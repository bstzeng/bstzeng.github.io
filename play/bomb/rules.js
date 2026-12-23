// 炸彈和說明書共用同一份規則，兩邊永遠一致
export const WIRE = { 紅: "#e8404a", 藍: "#3f7af0", 黃: "#f5c52f", 白: "#f4f4f4", 黑: "#26262e" };
export const COLS = ["鑫犇焱晶磊轟", "森鑫羴品驫焱", "淼猋犇矗聶森", "垚淼晶麤品蟲", "驫轟垚猋蟲磊", "聶麤羴矗鑫淼"];
export const IDIOM = ["一石二鳥", "二話不說", "三心二意", "四面八方", "五花八門", "六神無主", "七上八下", "八仙過海", "九牛一毛", "十全十美", "百發百中", "千變萬化", "三頭六臂", "一鳴驚人", "四平八穩", "百戰百勝"];
export const SIM = { odd: { 紅: "藍", 藍: "黃", 綠: "紅", 黃: "綠" }, even: { 紅: "綠", 藍: "紅", 綠: "黃", 黃: "藍" } };
export const STRIP = { 藍: 4, 黃: 7, 白: 1, 紅: 9 };
export const wireRules = [["有兩條以上的<b>紅線</b>", "剪<b>最後一條紅線</b>"], ["序號結尾是<b>奇數</b>，而且有<b>藍線</b>", "剪<b>第一條藍線</b>"], ["<b>沒有黃線</b>", "剪<b>第二條</b>線"], ["電池有<b>三顆以上</b>", "剪<b>第一條黃線</b>"], ["以上都不是", "剪<b>最後一條</b>線"]];
export function wire(L, sn, bt) { const last = L.lastIndexOf("紅"); if (L.filter((x) => x === "紅").length > 1) return last; if (sn % 2 && L.includes("藍")) return L.indexOf("藍"); if (!L.includes("黃")) return 1; if (bt >= 3) return L.indexOf("黃"); return L.length - 1; }
export const btnRules = [["按鈕是<b>藍色</b>，而且電池<b>只有一顆</b>", "按住"], ["按鈕寫著「<b>爆炸</b>」", "點一下"], ["按鈕是<b>紅色</b>，而且序號結尾是<b>偶數</b>", "點一下"], ["以上都不是", "按住"]];
export const btnHold = (c, s, sn, bt) => (c === "藍" && bt === 1 ? true : s === "爆炸" ? false : c === "紅" && sn % 2 === 0 ? false : true);
export function manual() {
  const T = (R) => `<ol>${R.map(([a, b]) => `<li>${a}<br>→ ${b}</li>`).join("")}</ol>`, dot = (k, c) => `<b style="color:${c}">${k}</b>`;
  return `<h2>拆彈說明書</h2><p>看炸彈的人<b>描述</b>，看說明書的人<b>指示</b>。每個模組解開後燈會變綠。做錯三次或時間到就爆炸。</p>
<h3>剪線</h3><p>由上往下看，用<b>第一條符合</b>的規則。</p>${T(wireRules)}
<h3>大按鈕</h3><p>由上往下看，用<b>第一條符合</b>的規則。</p>${T(btnRules)}<p>如果是「按住」，按鈕旁的燈條會亮起一種顏色。倒數計時出現下面的數字時（任何一位都可以）放開：</p><table>${Object.entries(STRIP).map(([k, v]) => `<tr><td>${k}色燈</td><td><b>${v}</b></td></tr>`).join("")}</table>
<h3>疊字鍵盤</h3><p>炸彈上有四個字。找出<b>同時有這四個字</b>的那一欄，依照欄裡<b>由上到下</b>的順序按。</p><table class="big"><tr>${COLS.map((_, i) => `<th>${i + 1}</th>`).join("")}</tr>${[0, 1, 2, 3, 4, 5].map((r) => `<tr>${COLS.map((c) => `<td>${c[r]}</td>`).join("")}</tr>`).join("")}</table>
<h3>成語轉盤</h3><p>四個轉盤要轉出下面其中一句成語，只有一句拼得出來。</p><p class="id">${IDIOM.map((s) => `<span>${s}</span>`).join("")}</p>
<h3>閃燈</h3><p>炸彈會閃一串顏色，照順序按<b>對應</b>的顏色。每次成功會多閃一個，共三輪。</p><table><tr><th>閃的顏色</th><th>序號奇數按</th><th>序號偶數按</th></tr>${["紅", "藍", "綠", "黃"].map((k) => `<tr><td>${k}</td><td><b>${SIM.odd[k]}</b></td><td><b>${SIM.even[k]}</b></td></tr>`).join("")}</table>`;
}
export const CSS = `.mn{font-family:"Noto Sans TC",system-ui,"PingFang TC","Microsoft JhengHei",sans-serif;color:#2c2230;background:#fff8e8;line-height:1.7;font-size:17px}.mn h2{font-size:26px;margin:0 0 6px}.mn h3{font-size:20px;margin:22px 0 4px;padding:4px 12px;background:#33283e;color:#fff;border-radius:10px}.mn ol{padding-left:24px;margin:6px 0}.mn li{margin:7px 0}.mn table{border-collapse:collapse;width:100%;margin:8px 0;text-align:center}.mn td,.mn th{border:1.5px solid #c8b89a;padding:5px}.mn .big td{font-size:25px;font-weight:800;padding:3px}.mn .id{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px}.mn .id span{background:#f0e2c0;border-radius:8px;text-align:center;font-weight:800;padding:4px}`;
