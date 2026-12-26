import './layers.js'; import { T, inside, polyD } from '../../lib/tour/kx.js'; import { Terra, cl, sm, mix, noise } from '../../lib/tour/cn/terra.js'; import { BL } from './bld.js';
// 座標：x 向東、z 向南，公尺；高度以池畔（海拔約 96.5 公尺）為 0。地形取自公開高程資料，池、路、建物取自開放地圖
export const J = await (await fetch(new URL('../data/park.json', import.meta.url))).json(); const pr = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
const RG = J.water[0].map(pr); export const AN = RG[1], AY = 7.4; // 安民沢：另一個高度的池
// 鏡湖池：金閣臺基四周的岸線依照片與建物底面修整
export const POND = (() => { const P = RG[0].filter(([x, z]) => !(x > -82 && x < -56 && z > -22 && z < -3)); let k = P.findIndex(([x, z]) => x < -66 && z < -22 && z > -27 && x > -73); const E = [[-57.6, -11.8], [-58.4, -5.6], [-74.2, -5.7], [-75.2, -7], [-75.2, -19], [-71, -20.6]]; if (k < 0) k = 0; const Q = [...P.slice(k), ...P.slice(0, k)], d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); return d(Q.at(-1), E[0]) < d(Q.at(-1), E.at(-1)) ? [...Q, ...E] : [...Q, ...E.reverse()]; })();
J.water = [[POND.flat()]]; export const RD = J.rd.map(r => [r[0], pr(r.slice(1))]);
export const WY = -.45, R0 = [-240, -260, 340, 210], K0 = [-67.9, -12.2, .043]; // 金閣中心、角度
const PADS = [], box = (x, z, w, d, a = 0, k = 6, y) => { if (y == null) { y = 0; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) y += L0.dem(x + i * w / 2, z + j * d / 2) + J.lo; y /= 9; } PADS.push({ x, z, w: w + 3, d: d + 3, a, k, y: Math.round(y * 10) / 10 }); };
const L0 = new Terra(J, { r: R0, k: .02, wy: WY });
for (const [i, x, z, w, d, a] of BL) { if (x < -45 && x > -145 && z > -40 && z < 80 || w * d > 1700) continue; void i; box(x, z, w, d, a); }
export const inAN = (x, z) => x > -66 && x < -4 && z > -128 && z < -90 && inside(AN, x, z);
const mod = (x, z, h) => { h += J.lo; if (x > -80 && x < 10 && z > -140 && z < -78) { const d = polyD(AN, x, z), i = inAN(x, z); if (i) h = AY - .5 - Math.min(.9, d * .3); else if (d < 9) h = mix(Math.max(h, AY + .25), h, sm(2, 9, d)); if (!i && d < 5.2) h = Math.max(AY + .22, h); } return h; };
export const L = new Terra(J, { r: R0, k: .02, wy: WY, mod, pads: PADS, hilly: 1, lowT: 1, wc: 0x9ab0a0,
  mat: (x, z, h, s) => { const e = x > 112 || z > 80 || x < -160 && z > -120; return e ? T.hillG : s > .5 ? T.hillG : T.mossG; }, tone: (x, z, h, s, n) => x > 150 ? [.78, .76, .7] : [.74 + n * .24, .76 + n * .22, .64 + n * .22],
  shoreMat: (x, z) => { const k = x > -76 && x < -56 && z > -22 && z < -4; return k ? { top: [T.grav, 0xd8d0c0], wall: [T.rock, 0xb0a898], cap: T.rock, cc: 0xc0b8a8 } : { top: [T.mossG], wall: [T.rock, 0xa8a090], cap: T.mossG, cc: 0xc8c8a8 }; },
  farTone: (x, z, y, s) => { const n = noise(x * .006, z * .006) * .5 + noise(x * .02 + 4, z * .02) * .5; return y < 10 && s < .05 ? [.8 + n * .1, .78 + n * .1, .74 + n * .1] : [.56 + n * .34, .62 + n * .34, .46 + n * .26].map(v => Math.min(1, v)); } });
const fl0 = L.floor.bind(L); L.floor = (x, z) => inAN(x, z) && polyD(AN, x, z) > .25 ? null : fl0(x, z); L.H = (x, z) => inAN(x, z) ? Math.max(fl0(x, z), AY) : fl0(x, z) ?? WY; export const GY = L.H; void cl;
