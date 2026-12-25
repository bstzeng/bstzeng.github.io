// 艇殼外形：耐壓殼半徑隨前後位置變化，圓心在水線下 3.2 公尺
export const YC = -3.2, W1 = 3.55, W2 = 3.75, W3 = 3; const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
export const PR = x => x > 31.8 ? lerp(4.1, 3.2, (x - 31.8) / 8.6) : x < -26.9 ? lerp(4.1, 2.6, (-26.9 - x) / 10.8) - Math.max(0, -37.7 - x) * .16 : 4.1;
export const hullZ = (x, y) => { const r = PR(x), d = y - YC; return Math.sqrt(Math.max(.01, r * r - d * d)); };
