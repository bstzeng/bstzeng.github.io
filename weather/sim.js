// 天氣模型（簡化）：由六個參數推算露點、雲、降水、霧、雷雨與颱風
// 場景比例：1 單位 = 10 公尺

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Magnus 公式：露點
export function dewPoint(T, RH) {
  const a = 17.62, b = 243.12;
  const g = Math.log(Math.max(1, RH) / 100) + a * T / (b + T);
  return b * g / (a - g);
}

// 蒲福風級
const BF = [[.3, '無風'], [1.6, '軟風'], [3.4, '輕風'], [5.5, '微風'], [8, '和風'], [10.8, '清風'], [13.9, '強風'], [17.2, '疾風'], [20.8, '大風'], [24.5, '烈風'], [28.5, '狂風'], [32.7, '暴風'], [Infinity, '颶風']];
export function beaufort(v) { for (let i = 0; i < BF.length; i++) if (v < BF[i][0]) return [i, BF[i][1]]; return [12, '颶風']; }

// 輸入：T 氣溫(°C) RH 相對濕度(%) W 風速(m/s) P 氣壓(hPa) I 不穩定度(0–1)
export function weather(s) {
  const { T, RH, W, P, I } = s;
  const Td = dewPoint(T, RH);
  const base = Math.max(0, 125 * (T - Td));            // 雲底（公尺）
  const lowP = clamp((1013 - P) / 45);                  // 低氣壓程度
  const highP = clamp((P - 1015) / 20);                 // 高氣壓（下沉氣流抑制雲）
  // 颱風：海溫夠高、夠濕、氣壓夠低
  const typhoon = T >= 26 && RH >= 78 && P <= 990 ? clamp((995 - P) / 45) : 0;
  // 雲量
  let cover = clamp((RH - 55) / 38 + I * .3 + lowP * .45 - highP * .5);
  // 霧：接近飽和、風弱（霧就是貼著地面的雲，上方常是晴空）
  const fog = RH >= 94 && W < 5 ? clamp((RH - 93) / 6) * clamp(1 - W / 5) * (1 - lowP) : 0;
  cover *= 1 - fog * .85;
  cover = Math.max(cover, typhoon);
  // 雲的厚度（對流越強、越濕越厚）
  let thick = clamp(cover * (.35 + I * .75) + lowP * .5 + (RH > 85 ? (RH - 85) / 30 : 0) * (1 - highP), 0, 1.6);
  thick = Math.max(thick, typhoon * 1.4);
  // 降水強度（mm/h）
  let rate = 0;
  // 需要上升運動（不穩定或低氣壓）才會下雨
  const lift = clamp(.2 + I * 1.2 + lowP * 1.2 - highP * .6);
  if (thick > .55 && RH >= 68) rate = ((thick - .55) * 26 * (RH / 100) + (I > .6 && T > 15 ? (I - .6) * 40 : 0)) * lift;
  rate += typhoon * 45;
  rate = Math.max(0, rate);
  // 雷雨：暖、濕、大氣不穩定
  const storm = T >= 14 && RH >= 62 && thick >= .85 ? clamp((I - .55) / .35) : 0;
  const thunder = Math.max(storm, typhoon > .3 ? .35 : 0);
  // 0°C 高度（公尺）：每升高 1 公里下降 6.5°C
  const freeze = T > 0 ? T / 6.5 * 1000 : 0;
  // 地面降水型態
  const kind = rate < .05 ? '' : T <= 0 ? '雪' : T <= 3 ? '雨夾雪' : '雨';
  // 實際風速（颱風會帶來強風）
  const wind = Math.max(W, typhoon * 52);
  return { Td, base, cover, thick, rate, storm, thunder, fog, freeze, kind, typhoon, wind };
}

// 颱風等級（中央氣象署：近中心最大風速）
export function typhoonClass(v) { return v >= 51 ? '強烈颱風' : v >= 32.7 ? '中度颱風' : v >= 17.2 ? '輕度颱風' : '熱帶性低氣壓'; }

// 天氣狀態與說明
export function describe(s, w, night) {
  const t = (n, d = 0) => n.toFixed(d);
  if (w.typhoon > .05) return ['🌀', `颱風（${typhoonClass(w.wind)}）`, `海溫 ${t(s.T)}°C ≥ 26°C、氣壓 ${t(s.P)} hPa 很低、空氣潮濕，雲帶繞著颱風眼逆時針旋轉，風速約 ${t(w.wind)} m/s。`];
  if (w.storm > .15) return ['⛈', '雷陣雨', `氣溫高、濕度高，加上大氣不穩定，暖空氣快速上升形成高聳的積雨雲，產生閃電和大雨（約 ${t(w.rate, 1)} mm/h）。`];
  if (w.fog > .4 && w.rate < 2) return ['🌫', '霧', `濕度 ${t(s.RH)}% 幾乎飽和、氣溫 ${t(s.T)}°C 很接近露點 ${t(w.Td, 1)}°C，水氣在地面附近凝結成霧。高氣壓下空氣穩定，霧不容易散去。`];
  if (w.kind === '雪') return ['🌨', '下雪', `氣溫 ${t(s.T)}°C 在冰點以下，雲中的冰晶落到地面前沒有融化。`];
  if (w.kind === '雨夾雪') return ['🌨', '雨夾雪', `氣溫 ${t(s.T)}°C 接近冰點，雪花在落下途中部分融化。`];
  if (w.kind === '雨') return [w.rate > 15 ? '🌧' : '🌦', w.rate > 15 ? '大雨' : w.rate > 4 ? '下雨' : '毛毛雨', `雲層夠厚、水氣充足，雲滴互相碰撞變大後落下，雨量約 ${t(w.rate, 1)} mm/h。${w.freeze < 900 ? `0°C 高度約 ${t(w.freeze)} 公尺，比山頂還低，所以山上在下雪。` : `0°C 高度約 ${t(w.freeze)} 公尺。`}`];
  if (w.fog > .2) return ['🌫', '霧', `濕度 ${t(s.RH)}% 幾乎飽和、氣溫 ${t(s.T)}°C 很接近露點 ${t(w.Td, 1)}°C，水氣在地面附近凝結成霧。`];
  if (w.cover > .75) return ['☁', '陰天', `空氣潮濕，雲底約 ${t(w.base)} 公尺，雲層覆蓋大部分天空，但還不夠厚，不會下雨。`];
  if (w.cover > .3) return ['⛅', '多雲', `空氣上升冷卻到露點 ${t(w.Td, 1)}°C 時凝結成雲，雲底約 ${t(w.base)} 公尺。`];
  return [night ? '🌙' : '☀', night ? '晴朗的夜晚' : '晴朗', `空氣乾燥（濕度 ${t(s.RH)}%），氣溫要降到露點 ${t(w.Td, 1)}°C 才會凝結，所以很難成雲。`];
}

export const PRESETS = {
  晴朗: { T: 26, RH: 45, W: 3, P: 1018, I: .2 },
  多雲: { T: 22, RH: 74, W: 6, P: 1010, I: .35 },
  下雨: { T: 18, RH: 92, W: 7, P: 1002, I: .45 },
  雷陣雨: { T: 32, RH: 86, W: 5, P: 1006, I: .92 },
  下雪: { T: -4, RH: 90, W: 4, P: 1006, I: .3 },
  濃霧: { T: 12, RH: 99, W: 1, P: 1021, I: .05 },
  颱風: { T: 29, RH: 93, W: 20, P: 948, I: .75 },
};
