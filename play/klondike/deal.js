import { rng } from "../kit/kit.js";
/** 牌 = s*13+r。seed → 七疊(末張翻開) + 牌庫 */
export const deal = (seed, R = rng) => { const r = R(seed * 97 + 5), d = Array.from({ length: 52 }, (_, i) => i); for (let i = 51; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } const T = []; let k = 0; for (let i = 0; i < 7; i++) { T.push({ c: d.slice(k, k + i + 1), u: i }); k += i + 1; } return { T, S: d.slice(k), W: [], F: [0, 0, 0, 0] }; };
