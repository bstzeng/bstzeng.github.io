// 座標：原點在聖彼得大教堂圓頂中心的地面，+x 朝東（廣場）、+z 朝南。博物館在北邊。平面依梵蒂岡博物館官方導覽圖換算（每像素 0.34 公尺），再把斜的房間轉正
export const Y = { b: 0, sq: -7, st: 2, lo: 7.6, md: 8, f1: 14, pc: 17.5, f2: 24, rf: 46.5, dr: 53, ln: 105, gr: -4.6, sc: -9.4 };
export const RD = 20.75, NV = 13, AI = [18, 30.4], X0 = 22, X1 = 117.4; // 圓頂內半徑、中殿半寬、側廊、中殿東西端
export const AP = [84.4, 90.4]; // 西側長廊
export const PIG = [92.4, -430.4, 157.4, -334], NIC = [125, -430.4, 8]; // 松果庭院與大壁龕
export const MO = [52.6, -462.5, 11.4], BR = [169.6, -455, 5], RO = [86.5, -467.6, 10.8]; // 雙螺旋、布拉曼特樓梯、圓廳
export const OC = [135, -470, 159, -446], OCC = 7.5;
export const SQ = { c: 322, r: 73.7, f: 24.6, par: 166, st: 186, ob: 25.5 }; // 橢圓廣場：方尖碑、柱廊內半徑、弧心
export const ngon = (cx, cz, R, n) => { const k = R / Math.cos(Math.PI / n); return Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * 2 * Math.PI; return [cx + Math.cos(a) * k, cz + Math.sin(a) * k]; }); };
// 圓頂夾層的步道：半徑隨高度縮小，坡度固定
export const shellR = y => y < 71 ? 23.5 : 4.5 + 19 * Math.sqrt(Math.max(0, 1 - ((y - 71) / 34.2) ** 2));
export const SHELL = (() => { const P = []; let a = .06, y = 53, d = .9; for (let i = 0; i < 400 && y < Y.ln - .01; i++) { const r = shellR(y); P.push([Math.cos(a) * r, Math.sin(a) * r, y, a, r]); let dy = d * .47, r2 = shellR(y + dy), dr = r - r2, h = Math.sqrt(Math.max(.05, d * d - dr * dr)); if (i < 2) dy = 0; y = Math.min(Y.ln, y + dy); a += h / r; } const r = shellR(y); P.push([Math.cos(a) * r, Math.sin(a) * r, y, a, r]); return P; })();
