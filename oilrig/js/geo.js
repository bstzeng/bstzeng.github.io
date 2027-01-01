// 座標：原點是上部平台的中心，x 往東、z 往南，y＝0 是海面，單位公尺
export const PI = Math.PI, P2 = PI * 2, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t, inR = (r, x, z, m = 0) => x > r[0] - m && x < r[2] + m && z > r[1] - m && z < r[3] + m;
// 各層甲板高度：下層、夾層、模組、露天、上露天、直升機坪、鑽台
export const Y = { cd: 31, mz: 37.2, md: 40.3, wd: 49.6, ud: 55.8, hd: 58.9, df: 62, mky: 90, crw: 126, bed: -145, cel: -76 };
export const QY = f => 31 + 3.1 * (f - 1);
// 平面格線
export const XA = -57.3, XB = -35.7, XC = -19.8, XD = 12.2, XE = 29.4, XF = 57, ZA = -27.5, ZB = -11.5, ZC = 11.5, ZD = 27.5;
// 四支水泥腳：立管（西北）、工作（西南）、北鑽井、南鑽井
export const LEG = { r: [-27.6, -19.5], u: [-27.3, 19.5], n: [20.8, -19.5], s: [20.8, 19.5] };
// 水泥腳外半徑（隨高度）：上端微張、海面附近最細、往海底變粗
export const legR = y => y > 20 ? mix(7.4, 8.4, sm(cl((y - 20) / 9))) : y > -10 ? 7.4 : mix(7.4, 11.6, sm(cl((-10 - y) / 66)));
export const ngon = (cx, cz, r, n, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i * P2 / n; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
// 工作豎井的各層（海床往上 49.5、55.5、61…128.5 公尺），最下面是底艙的兩層幫浦間
export const UY = [-141, -133.5, -95.5, -89.5, -84, -76, -66, -56, -45, -34, -24, -16.5, -5, 8, 20], UR = y => y > -30 ? 6.2 : y > -72 ? 7.4 : 8.6;
// 直升機坪
export const HR = 13.9, HC = { N: [-59.5, -25.5], S: [-59.5, 25.5] };
// 火炬臂
export const FLA = [60, 44, 0], FLB = [138, 128, 0];
// 儲油槽：六角排列的 24 格，其中四格往上長成水泥腳
export const CELLS = (() => { const L = [], h = 19.5; for (const [j, xs] of [[-2, [-39.5, -15.1, 9.3, 33.7]], [-1, [-51.7, -27.6, -3.2, 20.8, 45.6]], [0, [-63.9, -39.5, -15.1, 9.3, 33.7, 58.1]], [1, [-51.7, -27.3, -3.2, 20.8, 45.6]], [2, [-39.5, -15.1, 9.3, 33.7]]]) for (const x of xs) L.push([x, j * h, Math.abs(j) == 1 && (Math.abs(x + 27.5) < 1 || x == 20.8) ? 1 : 0]); return L; })();
export const SVX = [-22, 62.5, 44, 78.5], SVY = 3.4;
