// 貼圖層：[名稱, 每次重複的公尺數, 粗糙度]
const A = [['plain', 1, .8], ['plast', 4, .85], ['stone', 4.2, .92], ['stoneC', 2.6, .9], ['tile', .96, .62], ['tileE', .96, .6], ['raft', 1.2, .85], ['plank', 2.4, .42], ['beam', 1.6, .72], ['board', 1.8, .66], ['latt', 1, .7], ['shoji', 1, .8], ['tata', 1.91, .8], ['grav', 3, .95], ['grass', 4, .95], ['asph', 6, .95],
  ['water', 9, .08], ['bark', 1.4, .95], ['saku', 1, .9], ['leaf', 1, .9], ['pine', 1, .9], ['sama', 1, .9], ['gegyo', 1, .85], ['iron', 1.6, .5], ['door', 1.6, .7], ['city', 7, .8], ['roofB', 2, .7], ['fusu', 1, .8], ['sign', 1, .7], ['cloth', 1, .85], ['moss', 5, .95], ['lamp', 1, .6]];
export const NAMES = A.map(a => a[0]), SZ = A.map(a => a[1]), ROUGH = A.map(a => a[2]), L = Object.fromEntries(A.map((a, i) => [a[0], i]));
