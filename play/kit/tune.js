/** 樂團遊戲共用：更多公版曲、樂器音色、判定與選歌 */
import { SONGS, build, Player, chart, DIFF, hit, hz } from "./music.js";
import { tone, noise, shuffle } from "./kit.js";
export { chart, DIFF, hit, hz, build };
const T = (id, name, sub, key, bpm, mel, ch, st = "pop") => ({ id, name, sub, key, bpm, mel, ch, st });
export const MORE = [
  T("star", "小星星", "法國民謠", 60, [104, 116], "1 1 5 5|6 6 5-|4 4 3 3|2 2 1-|5 5 4 4|3 3 2-|5 5 4 4|3 3 2-|1 1 5 5|6 6 5-|4 4 3 3|2 2 1-", "1 4/1 4/1 5/1 1/4 1/5 1/4 1/5 1 4/1 4/1 5/1"),
  T("tiger", "兩隻老虎", "法國民謠", 65, [112, 126, 140], "1 2 3 1|1 2 3 1|3 4 5-|3 4 5-|5_ 6_ 5_ 4_ 3 1|5_ 6_ 5_ 4_ 3 1|1 5, 1-|1 5, 1-", "1 1 1 1 1 1 1/5 1/5"),
  T("lamb", "瑪莉有隻小羊", "美國童謠", 62, [116, 128, 140], "3 2 1 2|3 3 3-|2 2 2-|3 5 5-|3 2 1 2|3 3 3 3|2 2 3 2|1---", "1 1 5 1 1 1 5 1"),
  T("bridge", "倫敦鐵橋", "英國童謠", 60, [118, 130, 142], "5. 6_ 5 4|3 4 5-|2 3 4-|3 4 5-|5. 6_ 5 4|3 4 5-|2- 5-|3 1--", "1 1 5 1 1 1 5 1"),
  T("bells", "聖誕鈴聲", "皮爾彭特", 60, [132, 144], "3 3 3-|3 3 3-|3 5 1. 2_|3---|4 4 4. 4_|4 3 3 3_ 3_|3 2 2 3|2- 5-|3 3 3-|3 3 3-|3 5 1. 2_|3---|4 4 4. 4_|4 3 3 3_ 3_|5 5 4 2|1---", "1 1 1 1 4 1 2 5 1 1 1 1 4 1 5 1"),
  T("syne", "驪歌", "蘇格蘭民謠", 65, [92, 98], "0 0 0 5,|1. 1_ 1 3|2. 1_ 2 3|1. 1_ 3 5|6-- 6|5. 3_ 3 1|2. 1_ 2 3|1. 6,_ 6, 5,|1---", "1 1 5 1 4 1 5 4/5 1", "soft"),
  T("susanna", "噢！蘇珊娜", "福斯特", 62, [126, 138], "0 0 0 1_ 2_|3 5 5. 6_|5 3 1. 2_|3 3 2 1|2-- 1_ 2_|3 5 5. 6_|5 3 1. 2_|3 3 2 2|1---|4- 4-|6 6- 6|5 5 3 1|2-- 1_ 2_|3 5 5. 6_|5 3 1. 2_|3 3 2 2|1---", "1 1 1 1 5 1 1 1/5 1 4 4 1 5 1 1 1/5 1"),
];
export const ALL = [...MORE, ...SONGS];
export const song = (id) => ALL.find((s) => s.id === id);
export const pickSong = (g, ids, fn, sub = "挑一首來演奏") => g.choose("選一首歌", sub, ids.map((id) => { const s = song(id); return { icon: { star: "⭐", tiger: "🐯", lamb: "🐑", bridge: "🌉", bells: "🔔", syne: "🎓", susanna: "🪕", ode: "🎼", jasmine: "🌼", canon: "🎻", peddler: "🧺", cancan: "💃", hall: "👺" }[id], name: s.name, sub: s.sub, fn: () => fn(id) }; }));
/** 伴奏播放器：mute 去掉主旋律；silent 只走時間 */
export class Run {
  constructor(id, { lead = 2.4, mute = 0 } = {}) { this.s = build(song(id)); if (mute) this.s.ev = this.s.ev.filter((e) => e.i !== "lead" && e.i !== "lead2"); this.p = new Player(this.s, lead); }
  get t() { return this.p.t; } get heard() { return this.p.heard; } get done() { return this.p.t > this.s.len + 1.2; } get beat() { return this.p.beat; }
  update(dt, silent) { if (silent) { this.p.t += dt; const E = this.p.s.ev; while (this.p.i < E.length && E[this.p.i].t < this.p.t) this.p.i++; } else this.p.update(dt); }
}
/** 音色：n 是 MIDI 音高 */
export const inst = {
  piano(n, v = 1, d = .9) { const f = hz(n); tone(f, d, { type: "triangle", vol: .3 * v }); tone(f * 2, d * .5, { type: "sine", vol: .1 * v }); tone(f * 3, d * .22, { type: "sine", vol: .05 * v }); noise(.012, { vol: .05 * v, f: 3000 }); },
  xylo(n, v = 1) { const f = hz(n + 12); tone(f, .42, { type: "sine", vol: .32 * v }); tone(f * 3, .09, { type: "sine", vol: .14 * v }); noise(.012, { vol: .1 * v, f: 2400 }); },
  bell(n, v = 1) { const f = hz(n + 12); tone(f, 1.5, { type: "sine", vol: .22 * v }); tone(f * 2.01, .9, { type: "sine", vol: .09 * v }); tone(f * 3.02, .5, { type: "sine", vol: .06 * v }); },
  guitar(n, v = 1, at = 0) { const f = hz(n); tone(f, .95, { type: "triangle", vol: .2 * v, at }); tone(f, .35, { type: "sawtooth", vol: .05 * v, at }); tone(f * 2, .3, { type: "sine", vol: .05 * v, at }); },
};
/** 找最接近的未打音符；ok(n) 篩選。回傳 [音符, 誤差] */
export function near(N, t, ok = () => 1, w = .16) { let b = null, e = w; for (const n of N) { if (n.t < t - w) continue; if (n.t > t + w) break; if (n.z || !ok(n)) continue; const d = Math.abs(n.t - t); if (d < e) { e = d; b = n; } } return [b, e]; }
export const J = (e) => e < .055 ? ["完美", "#ffe04a", 100, 0] : e < .105 ? ["不錯", "#8affa8", 60, 1] : ["勉強", "#8ad0ff", 30, 2];
export const grade = (acc) => acc >= .93 ? 3 : acc >= .78 ? 2 : acc >= .55 ? 1 : 0;
