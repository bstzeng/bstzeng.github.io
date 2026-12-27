// 尺寸：依館方 2026 年 11 月版樓層圖量測（圖上 1 像素約 0.1335 公尺），整棟長 193.5、寬 68.6 公尺。+x 東、−z 北，原點在大樓正中央
export const X = p => Math.round((p - 749.5) * 13.35) / 100, Z1 = p => Math.round((p - 958.5) * 14) / 100, Z2 = p => Math.round((p - 279) * 14) / 100;
export const A = [-96.7, -72, -40.4, -15.7, 15.7, 40.4, 72, 96.7]; // 四座石砌方塊與三座玻璃中庭的分界
export const N = -34.2, GN = -28.6, SN = -7.6, OV = 1, SS = 7.6, GS = 28.6, S = 34.2; // 北面、玻璃退縮線、脊廊、二樓挑台邊、南面
export const Y = { l: -6, g: 0, f2: 8.5, at: 18, top: 23.8, out: -1.5 };
export const RB = { w: [-67, -45.6], e: [45.6, 67], z: 13.4 }; // 展廳前方的洗手間區
export const PL = [-28.05, -21.9, 11.7], SK = [46.5, -13.6, 3.35]; // 天文館、天空實驗室
export const ngon = (cx, cz, R, n) => { const k = R / Math.cos(Math.PI / n); return Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * 2 * Math.PI; return [cx + Math.cos(a) * k, cz + Math.sin(a) * k]; }); };
