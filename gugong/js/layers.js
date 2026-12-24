// 貼圖層編號（烘焙工具與執行期共用）
const N = `roofY roofG roofK roofGrey wallRed brickBig brickFine paveBrick
paveStone floorGold marble marblePanel marbleCloud dragonRelief woodRed leafA
winA leafB winB leafC winC beamHe beamXuan beamSu
dougong rafter ceilDragon ceilCrane ceilPaper gateStud goldDragon gold
carpet wallpaper zitan zitanCarved brocadeY brocadeB scrollLand scrollCall
books lacquer porcelain cloisonne bronze rock bark leaves
glazedDeco nineDragon ground water pebble bamboo thangka gable
facadeA facadeB plain goods paperLit roofEdge mural brickWest`.split(/\s+/);
export const NAMES = N;
export const L = Object.fromEntries(N.map((n, i) => [n, i]));
// 每張貼圖重複一次代表的公尺數（fit 類用 0..1，不受影響）
export const SZ = N.map(() => 1);
const s = { roofY: 1.8, roofG: 1.8, roofK: 1.8, roofGrey: 1.6, wallRed: 5, brickBig: 2.4, brickFine: 1.6, paveBrick: 3.2, paveStone: 4, floorGold: 2.6, marble: 2.5, marbleCloud: 1.2, woodRed: 1.6, ceilDragon: 0.95, ceilCrane: 0.8, ceilPaper: 2, gold: 0.8, goldDragon: 1.6, carpet: 2.4, wallpaper: 1.2, zitan: 1.2, brocadeY: 0.6, brocadeB: 0.7, rock: 1.6, bark: 1, leaves: 1.6, ground: 6, water: 6, pebble: 2, bamboo: 0.8, porcelain: 0.5, cloisonne: 0.4, bronze: 0.8, plain: 1, brickWest: 1.8, rafter: 1.2, dougong: 1.1, roofEdge: 0.9 };
for (const k in s) SZ[L[k]] = s[k];
export const ROUGH = N.map(() => 0.8);
const r = { roofY: 0.46, roofG: 0.32, roofK: 0.35, roofGrey: 0.85, floorGold: 0.13, marble: 0.6, marblePanel: 0.6, woodRed: 0.45, leafA: 0.5, winA: 0.55, goldDragon: 0.32, gold: 0.3, zitan: 0.35, zitanCarved: 0.4, lacquer: 0.25, porcelain: 0.12, cloisonne: 0.28, bronze: 0.45, glazedDeco: 0.25, nineDragon: 0.22, water: 0.08, gateStud: 0.45, roofEdge: 0.35, brocadeY: 0.55, brocadeB: 0.55, facadeA: 0.6, beamHe: 0.55 };
for (const k in r) ROUGH[L[k]] = r[k];
