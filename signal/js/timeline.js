// 時間模型：示意耗時（毫秒）與教學步驟
// 所有數值都是「假設」，用來說明數量級與先後順序，不是量測值。

export const PROMPT = '天空為什麼是藍色的？';
// 示意分詞：依詞語切分（不是任何真實模型的分詞器）
export const PROMPT_TOKENS = [
  { t: '天空', id: 48213 }, { t: '為什麼', id: 9182 }, { t: '是', id: 3221 },
  { t: '藍色', id: 77510 }, { t: '的', id: 1046 }, { t: '？', id: 30 },
];
export const CONTEXT_TOKENS = 1200; // 示意：含系統提示等，共 1,200 個 token 進入 prefill
export const REPLY = ['天空', '看起來', '是', '藍色', '的', '，', '是', '因為', '陽光', '裡', '各種', '顏色', '的', '光', '碰到', '空氣', '分子', '時', '，', '波長', '較短', '的', '藍光', '比', '紅光', '更', '容易', '被', '散射', '到', '四面八方', '（', '瑞利', '散射', '）', '。', '所以', '不管', '往', '天空', '哪個', '方向', '看', '，', '都', '有', '被', '散射', '過來', '的', '藍光', '進入', '眼睛', '。'];
export const DECODE_MS = 30; // 假設：每產生一個後續 token 約 30 ms
export const FLUSH_MS = 50; // 假設：第一個 token 立刻送出，之後服務端每 50 ms 把累積的 token 包成一個串流區塊

export const CATS = {
  pc: { name: '家中電腦', color: '#4fd8ff' },
  home: { name: '家中網路', color: '#7cff6b' },
  isp: { name: '接取與骨幹', color: '#b98cff' },
  dc: { name: '資料中心', color: '#ff8ad8' },
  gpu: { name: 'GPU 運算', color: '#fcee0a' },
  screen: { name: '顯示', color: '#ffb347' },
};

// 階段（主線，依序發生）。note 為假設說明
function stageList(mode) {
  const wifi = mode === 'wifi';
  return [
    { id: 'S1', short: '鍵盤', name: '鍵盤掃描與去彈跳', cat: 'pc', dur: 4, note: '假設鍵盤控制器約每 1 ms 掃描、需連續數次一致才確認，約 4 ms' },
    { id: 'S2', name: 'USB 輪詢送出按鍵報告', cat: 'pc', dur: 1, note: '假設 USB 輪詢間隔 1 ms（全速 HID 常見設定）' },
    { id: 'S3', name: '中斷 → 作業系統 → 瀏覽器處理 Enter', cat: 'pc', dur: 0.5, note: '假設約 0.5 ms，依電腦負載可多可少' },
    { id: 'S4', name: '取出 prompt、編碼、TLS 加密、TCP/IP 封裝', cat: 'pc', dur: 0.3, note: '假設約 0.3 ms' },
    { id: 'S5', name: '網卡 DMA 讀取待傳資料', cat: 'pc', dur: 0.005, note: '假設約 5 µs（含 CPU 通知網卡、DMA 讀取）' },
    wifi
      ? { id: 'S6', short: 'Wi‑Fi', name: 'Wi‑Fi：等頻道空檔＋無線傳送＋確認', cat: 'home', dur: 2.5, note: '假設約 2.5 ms；家中有其他裝置時可能更久' }
      : { id: 'S6', short: '有線', name: '有線：PHY → 雙絞線 → 路由器', cat: 'home', dur: 0.02, note: '假設約 20 µs（1 Gbps 傳送一個封包＋線上傳播）' },
    { id: 'S7', name: '家用路由器 NAT 與轉送', cat: 'home', dur: 0.1, note: '假設約 0.1 ms' },
    { id: 'S8', short: 'ONT', name: 'ONT 等上行時槽、電轉光、到電信機房', cat: 'isp', dur: 1.0, note: '假設 GPON 上行排程等待約 1 ms' },
    { id: 'S9', name: '接取與都會網路', cat: 'isp', dur: 0.5, note: '假設約 0.5 ms' },
    { id: 'S10', short: '去程海纜', name: '骨幹＋海纜（去程）', cat: 'isp', dur: 56, note: '假設光纖路徑約 11,000 km；光在光纖中約每秒 20 萬公里 → 55 ms，另加路由器與排隊約 1 ms' },
    { id: 'S11', short: '入口', name: '資料中心入口、負載平衡、TLS 解密', cat: 'dc', dur: 1.5, note: '假設約 1.5 ms' },
    { id: 'S12', short: '排隊', name: '排隊等 GPU 空出位置', cat: 'dc', dur: 40, note: '假設約 40 ms；尖峰時段可能更久' },
    { id: 'S13', name: '分詞並複製到 GPU', cat: 'gpu', dur: 0.5, note: '假設約 0.5 ms' },
    { id: 'S14', short: 'Prefill', name: 'Prefill：1,200 個 token 一起算', cat: 'gpu', dur: 120, note: '假設上下文 1,200 個 token（含系統提示），兩張 GPU 約 120 ms' },
    { id: 'S15', name: '輸出層打分數、選出第一個 token', cat: 'gpu', dur: 1, note: '假設約 1 ms' },
    { id: 'R1', name: 'token 轉文字、包成串流區塊、加密', cat: 'dc', dur: 0.3, note: '假設約 0.3 ms', back: true },
    { id: 'R2', name: '資料中心出口', cat: 'dc', dur: 0.5, note: '假設約 0.5 ms', back: true },
    { id: 'R3', short: '回程海纜', name: '海纜＋骨幹（回程走另一條）', cat: 'isp', dur: 61, note: '假設回程光纖路徑約 12,000 km → 60 ms，另加約 1 ms', back: true },
    { id: 'R4', name: '都會網路 → OLT → ONT（下行）', cat: 'isp', dur: 0.6, note: '假設約 0.6 ms；下行是廣播，不用等時槽', back: true },
    { id: 'R5', name: '家用路由器', cat: 'home', dur: 0.1, note: '假設約 0.1 ms', back: true },
    wifi
      ? { id: 'R6', name: 'Wi‑Fi：基地台等空檔後發射', cat: 'home', dur: 1.5, note: '假設約 1.5 ms', back: true }
      : { id: 'R6', name: '有線：雙絞線 → 網卡', cat: 'home', dur: 0.02, note: '假設約 20 µs', back: true },
    { id: 'R7', name: '網卡 DMA 寫入記憶體、中斷', cat: 'pc', dur: 0.02, note: '假設約 20 µs', back: true },
    { id: 'R8', name: 'TCP 重組、TLS 解密、瀏覽器解析與排版', cat: 'pc', dur: 1.5, note: '假設約 1.5 ms', back: true },
    { id: 'R9', short: '螢幕', name: '等螢幕下一次更新', cat: 'screen', dur: 8, note: '假設 60 Hz 螢幕，平均約等半格 8 ms', back: true },
  ];
}

export function buildTimeline(mode) {
  const stages = stageList(mode);
  let t = 0;
  for (const s of stages) { s.t0 = t; t += s.dur; s.t1 = t; }
  const st = Object.fromEntries(stages.map((s) => [s.id, s]));
  const T = (id, f = 0) => st[id].t0 + st[id].dur * f;
  const tFirstToken = st.S15.t1;
  const tFirstShown = st.R9.t1;
  const returnLatency = tFirstShown - tFirstToken; // 從第一個 token 算出到顯示
  // 後續 token 與串流區塊
  const tokTimes = REPLY.map((_, k) => tFirstToken + k * DECODE_MS);
  const chunks = [];
  chunks.push({ toks: [0], flush: tFirstToken });
  let k = 1, n = 1;
  while (k < REPLY.length) {
    const flush = tFirstToken + n * FLUSH_MS;
    const toks = [];
    while (k < REPLY.length && tokTimes[k] <= flush) toks.push(k++);
    if (toks.length) chunks.push({ toks, flush });
    n++;
  }
  chunks.forEach((c) => { c.shown = c.flush + returnLatency; c.text = c.toks.map((i) => REPLY[i]).join(''); });
  const tEnd = chunks[chunks.length - 1].shown + 20;
  const wifi = mode === 'wifi';
  const nicId = wifi ? 'wifinic' : 'nic';
  const pcieId = wifi ? 'pciewifi' : 'pcienic';

  const steps = [];
  const add = (o) => steps.push(o);
  // ===================== 一、家用電腦與主機板 =====================
  add({ key: 'enter', ch: 1, title: '按下 Enter', sim: [0, T('S1', 1)], dur: 7, color: 'up',
    cam: ['keyboard', 'monitor'],
    hops: [{ l: 'enterscan', d: 1, t: [0, 0.3] }],
    work: [{ c: 'kbmcu', t: [0.3, 1], label: '掃描按鍵矩陣＋去彈跳' }],
    text: '你按下 Enter，按鍵下的開關接通。鍵盤控制器大約每 1 毫秒掃描一次按鍵矩陣，連續幾次都看到同樣結果（去彈跳），才確認「Enter 被按下」。這時螢幕上的 prompt 早就打好、存在電腦記憶體裡了。' });
  add({ key: 'usb', ch: 1, title: '事件線一：USB 送出按鍵報告', sim: [T('S2'), T('S2', 1)], dur: 7, color: 'up',
    cam: ['keyboard', 'usbport', 'pch'],
    hops: [{ l: 'usbcable', d: 1, t: [0, 0.5] }, { l: 'usbtrace', d: 1, t: [0.5, 0.85] }],
    work: [{ c: 'usbc', t: [0.85, 1], label: '收到 HID 報告' }],
    text: 'USB 由電腦端主導：主機板上的 USB 控制器每 1 毫秒問一次鍵盤「有新資料嗎？」。鍵盤等到被問，才把 8 位元組的 HID 報告送出（Enter 的鍵碼是 0x28）。USB 線用 D+、D− 兩條線的電壓差（差動訊號）傳遞位元。' });
  add({ key: 'irq', ch: 1, title: '中斷：通知 CPU 有按鍵', sim: [T('S3'), T('S3', 1)], dur: 7, color: 'up',
    cam: ['pch', 'cpu'],
    hops: [{ l: 'usbup', d: 1, t: [0, 0.2] }, { l: 'dmi', d: 1, t: [0.2, 0.55] }],
    work: [{ c: 'cpu', t: [0.55, 1], label: '驅動程式 → 瀏覽器：keydown「Enter」' }],
    text: 'USB 控制器經 DMI 送出中斷，請 CPU 先暫停手邊工作。作業系統的驅動程式把報告翻譯成「鍵盤事件」，交給正在前景的瀏覽器分頁。網頁程式收到 Enter，才決定「把輸入框裡的文字送出去」。' });
  add({ key: 'prompt', ch: 1, title: '事件線二：從記憶體取出 prompt', sim: [T('S4'), T('S4', 1)], dur: 10, color: 'up', panel: 'bytes', panelView: 'home-out',
    cam: ['cpu', 'dram'],
    hops: [{ l: 'membus', d: 1, t: [0, 0.25] }, { l: 'membus', d: -1, t: [0.8, 1] }],
    work: [{ c: 'dram', t: [0, 0.2], label: '讀出 prompt 字串' }, { c: 'cpu', t: [0.25, 0.8], label: 'JSON → HTTP/2 → TLS 加密 → TCP/IP' }, { c: 'dram', t: [0.85, 1], label: '寫入傳送緩衝區' }],
    text: '這是第二條事件線：程式收到 Enter 後，才去記憶體取出你早就打好的「天空為什麼是藍色的？」（UTF‑8 共 30 個位元組）。CPU 把它包成 JSON 請求，放進 HTTP/2 資料框，再用 TLS 加密，最後加上 TCP 與 IP 標頭，寫回記憶體等網卡來拿。' });
  add({ key: 'dma', ch: 1, title: 'DMA：網卡自己到記憶體搬資料', sim: [T('S5'), T('S5', 0.9)], dur: 9, color: 'up',
    cam: ['cpu', 'dram', 'pch', nicId],
    hops: [
      { l: 'dmi', d: -1, t: [0, 0.12], thin: true }, { l: 'pcieup', d: -1, t: [0.12, 0.18], thin: true }, { l: pcieId, d: 1, t: [0.18, 0.3], thin: true },
      { l: 'membus', d: 1, t: [0.36, 0.5] }, { l: 'dmi', d: -1, t: [0.5, 0.68] }, { l: 'pcieup', d: -1, t: [0.68, 0.76] }, { l: pcieId, d: 1, t: [0.76, 1] },
    ],
    work: [{ c: 'cpu', t: [0, 0.12], label: '寫「門鈴」暫存器通知網卡' }, { c: nicId, t: [0.3, 0.36], label: '發出 DMA 讀取' }, { c: 'cpu', t: [0.36, 0.5], label: '只有記憶體控制器在動，核心去忙別的' }],
    text: 'CPU 只做一件小事：寫一下網卡的「門鈴」暫存器，告訴它「資料放在記憶體某處」。接著網卡自己經 PCIe 發出讀取要求，記憶體控制器把資料直接送給網卡，這就是 DMA（直接記憶體存取）。CPU 核心不用一個位元組一個位元組地搬。' });
  add({ key: 'probe', ch: 1, title: '放大走線：探點 A、B 的時間差', sim: [T('S5', 0.9), T('S5', 1)], dur: 16, color: 'up', panel: 'probe', local: { unit: 'ns', span: 3 },
    cam: ['pcieport', nicId], probe: pcieId,
    hops: [{ l: pcieId, d: 1, t: [0.1, 0.43], slow: true }],
    text: '這段是 PCIe 的傳送差動對：兩條並行的銅線，一條電壓升高時另一條降低。在走線兩端放探點 A、B，同一個電壓變化會先到 A、後到 B。假設走線 15 公分、訊號每奈秒走 15 公分，兩點就差約 1 奈秒。暫停後可以逐格比較，也能在走線上拖動探點。' });
  // ===================== 二、有線 / Wi‑Fi =====================
  if (!wifi) {
    add({ key: 'phy', ch: 2, grp: 'net', title: '有線：網卡 → PHY → 變壓器 → RJ45', sim: [T('S6'), T('S6', 0.3)], dur: 9, color: 'up',
      cam: ['nic', 'phy', 'magnet', 'rj45'],
      hops: [{ l: 'macphy', d: 1, t: [0.2, 0.4] }, { l: 'phymag', d: 1, t: [0.4, 0.65] }, { l: 'magrj', d: 1, t: [0.65, 1] }],
      work: [{ c: 'nic', t: [0, 0.2], label: 'MAC：加上乙太網路標頭與檢查碼' }],
      convert: [{ c: 'phy', t: [0.35, 1], text: 'PHY：數位位元 → 4 對線上的多階電壓（PAM‑5）' }, { c: 'magnet', t: [0.6, 1], text: '變壓器：磁耦合傳遞，兩邊電路隔離' }],
      text: '網卡的 MAC 把 IP 封包包成乙太網路訊框（加上兩端的 MAC 位址與檢查碼）。PHY 晶片把位元轉成 5 種電壓位階（PAM‑5），在 4 對雙絞線上同時傳送。隔離變壓器用磁場傳遞訊號，讓電腦和網路線兩邊的電路不直接相連。' });
    add({ key: 'cable', ch: 2, grp: 'net', title: '有線：雙絞線到路由器', sim: [T('S6', 0.3), T('S6', 1)], dur: 7, color: 'up',
      cam: ['rj45', 'router'],
      hops: [{ l: 'ethcable', d: 1, t: [0, 0.8] }, { l: 'lancpu', d: 1, t: [0.8, 1] }],
      convert: [{ c: 'lan', t: [0.7, 1], text: '路由器的 PHY：電壓 → 數位位元' }],
      text: '雙絞線把兩條線互相纏繞，外來雜訊同時影響兩條，相減後就抵消了。電壓變化在網路線裡大約每 5 奈秒走 1 公尺。路由器的 LAN 埠收到後，交換晶片再把訊框交給路由器 CPU。' });
  } else {
    add({ key: 'wifirf', ch: 2, grp: 'net', title: 'Wi‑Fi：無線網卡 → 射頻電路', sim: [T('S6'), T('S6', 0.15)], dur: 8, color: 'up',
      cam: ['wifinic', 'rf', 'antpc'],
      hops: [{ l: 'wifirf', d: 1, t: [0.55, 1] }],
      work: [{ c: 'wifinic', t: [0, 0.55], label: '加上 802.11 標頭、Wi‑Fi 加密（WPA3）' }],
      convert: [{ c: 'rf', t: [0.6, 1], text: '射頻電路：數位基頻 → 5 GHz 無線電訊號' }],
      text: '無線網路介面把封包包成 802.11 訊框，並用 Wi‑Fi 密碼再加密一層（WPA3，只保護「空中」這一段）。射頻電路把數位訊號調變到 5 GHz 的無線電頻率，再放大。' });
    add({ key: 'wifiwait', ch: 2, grp: 'net', title: 'Wi‑Fi：先聽、等空檔', sim: [T('S6', 0.15), T('S6', 0.6)], dur: 7, color: 'up',
      cam: ['rf', 'antpc', 'router'],
      hops: [{ l: 'rfant', d: 1, t: [0.8, 1] }],
      work: [{ c: 'rf', t: [0, 0.8], label: '聽頻道：有人在講話就等（CSMA/CA）' }],
      text: '家裡的手機、平板和電腦共用同一個無線頻道。發射前要先「聽」，頻道忙就等一段隨機時間再試（CSMA/CA）。這段等待是 Wi‑Fi 比有線多出來的主要時間，示意為約 1 毫秒以上。' });
    add({ key: 'radio', ch: 2, grp: 'net', title: 'Wi‑Fi：電磁波穿過房間', sim: [T('S6', 0.6), T('S6', 1)], dur: 8, color: 'up',
      cam: ['antpc', 'router'],
      hops: [{ l: 'radio', d: 1, t: [0, 0.75] }, { l: 'apcpu', d: 1, t: [0.75, 1] }],
      convert: [{ c: 'antpc', t: [0, 0.5], text: '天線：導線上的電流 → 空間中的電磁波' }, { c: 'ap', t: [0.6, 1], text: '基地台：電磁波 → 數位資料' }],
      text: '天線把來回振盪的電流變成向四面八方擴散的電磁波（圖中的波前圓弧），以光速前進，10 公尺只要約 33 奈秒。基地台的天線收到微弱的波，射頻電路放大、解調，還原成資料，再交給同一台設備裡的路由器部分，最後回傳確認（ACK）。' });
  }
  add({ key: 'nat', ch: 2, title: '匯合：路由器 NAT 與轉送', sim: [T('S7'), T('S7', 1)], dur: 8, color: 'up',
    cam: ['router', 'ont'],
    hops: [{ l: 'cpuwan', d: 1, t: [0.7, 1] }],
    work: [{ c: 'rcpu', t: [0, 0.7], label: 'NAT：192.168.1.23 → 203.0.113.25' }],
    text: '有線和 Wi‑Fi 兩條路在路由器 CPU 這裡匯合，後面完全相同。家裡每台裝置用內部位址（例如 192.168.1.23），路由器把它換成電信商給你的對外位址（示意 203.0.113.25）並記下來，回覆回來時才知道要交給誰。' });
  // ===================== 三、家中路由器到資料中心 =====================
  add({ key: 'ont', ch: 3, title: 'ONT：電變光，等上行時槽', sim: [T('S8'), T('S8', 1)], dur: 9, color: 'up', badge: true,
    cam: ['router', 'ont', 'splitter', 'olt'],
    hops: [{ l: 'wanont', d: 1, t: [0, 0.2] }, { l: 'ontfiber', d: 1, t: [0.75, 0.88] }, { l: 'splolt', d: 1, t: [0.88, 1] }],
    work: [{ c: 'ont', t: [0.2, 0.75], label: '等 OLT 分配的上行時槽' }],
    convert: [{ c: 'ont', t: [0.6, 1], text: 'ONT：電 → 光（上行 1310 nm）' }],
    text: '本示範的路線：光纖到府（GPON）。同一條光纖經分光器由附近多戶共用，所以 ONT 要等電信機房的 OLT 分配時槽，輪到了才發光。本示範採用 HTTPS：HTTP/2＋TLS 1.3＋TCP＋IPv4。TCP 與 TLS 連線在你打開聊天頁時就建立好了，所以計時從按下 Enter 開始，不包含握手。' });
  add({ key: 'olt', ch: 3, title: '電信機房：光變電，進入都會網路', sim: [T('S9'), T('S9', 1)], dur: 7, color: 'up',
    cam: ['olt', 'metro', 'ra'],
    hops: [{ l: 'oltmetro', d: 1, t: [0.25, 0.6] }, { l: 'metrora', d: 1, t: [0.6, 1] }],
    work: [{ c: 'olt', t: [0, 0.25], label: '光 → 電' }],
    convert: [{ c: 'olt', t: [0, 0.4], text: 'OLT：光 → 電，再用另一組光模組送往都會網路' }],
    text: 'OLT 把光訊號轉回電，交給都會匯聚路由器。從這裡開始，每台路由器之間多半是光纖：每一段都由兩端的光模組負責「電 → 光 → 電」。' });
  add({ key: 'router', ch: 3, title: '停在骨幹路由器：入口與出口', sim: [T('S10'), T('S10', 0.002)], dur: 18, color: 'up', panel: 'router', stops: [0.36, 0.78],
    cam: ['metro', 'ra', 'landa'], camPad: 60,
    hops: [{ l: 'metrora', d: 1, t: [0, 0.34] }, { l: 'ralanda', d: 1, t: [0.8, 1] }],
    work: [{ c: 'ra', t: [0.34, 0.8], label: '查路由表、TTL − 1、換新的鏈路層標頭' }],
    text: '點一下封包，或等它自動停下：先在入口看收到的光訊號和封包內容，再看路由器根據「目的 IP」查表決定下一跳，最後在出口看重新送出的訊號。鏈路層標頭每一跳都換新；IP 標頭只有 TTL 減 1；裡面的 TLS 加密資料原封不動，路由器也看不懂。' });
  add({ key: 'ocean', ch: 3, title: '跨海：光走 11,000 公里', sim: [T('S10', 0.002), T('S10', 1)], dur: 9, color: 'up',
    cam: ['ra', 'landa', 'landa2', 'border'],
    hops: [{ l: 'ralanda', d: 1, t: [0, 0.08] }, { l: 'cablea', d: 1, t: [0.08, 0.88] }, { l: 'landa2border', d: 1, t: [0.88, 1] }],
    convert: [{ c: 'landa', t: [0.02, 0.3], text: '海纜系統：多種波長的光同時傳（DWDM）' }],
    text: '光在玻璃光纖裡每秒約走 20 萬公里（真空光速的三分之二）。假設去程光纖路徑約 11,000 公里，單程就要約 55 毫秒，加上沿途路由器約 1 毫秒。距離是物理限制，再快的電腦也省不掉。' });
  // ===================== 四、資料中心與多 GPU 推論 =====================
  add({ key: 'dcin', ch: 4, title: '資料中心：解密，看到 prompt', sim: [T('S11'), T('S11', 1)], dur: 10, color: 'up', panel: 'bytes', panelView: 'server-in',
    cam: ['border', 'lb', 'snic', 'hcpu', 'hmem', 'endpoint'],
    hops: [{ l: 'borderlb', d: 1, t: [0, 0.18] }, { l: 'lbsnic', d: 1, t: [0.18, 0.36] }, { l: 'snicsw', d: 1, t: [0.36, 0.46] }, { l: 'swcpu', d: 1, t: [0.46, 0.58] }, { l: 'cpuhmem', d: 1, t: [0.58, 0.66] }, { l: 'cpuep', d: 1, t: [0.7, 0.8] }],
    work: [{ c: 'snic', t: [0.36, 0.46], label: 'DMA 寫入主機記憶體' }, { c: 'endpoint', t: [0.8, 1], label: 'TLS 解密 → 看到 prompt 明文' }],
    text: '邊界路由器、負載平衡器把請求交給一台推論伺服器。資料中心網卡同樣用 DMA 把資料放進主機記憶體。服務端點是 TLS 連線的另一端，到這裡才解開加密，看到「天空為什麼是藍色的？」。' });
  add({ key: 'queue', ch: 4, title: '排隊：等 GPU 空出位置', sim: [T('S12'), T('S12', 1)], dur: 7, color: 'up',
    cam: ['hcpu', 'gpu0', 'gpu1'],
    work: [{ c: 'gpu0', t: [0, 1], label: '正在算別人的請求', other: true }, { c: 'gpu1', t: [0, 1], label: '正在算別人的請求', other: true }, { c: 'endpoint', t: [0, 1], label: '你的請求在佇列中' }],
    text: 'GPU 很貴，會同時處理很多人的請求（批次）。你的請求要等下一個空位，示意為 40 毫秒；尖峰時段可能更久。' });
  add({ key: 'token', ch: 4, title: '分詞：文字變成 token', sim: [T('S13'), T('S13', 1)], dur: 10, color: 'up', panel: 'tokens',
    cam: ['hcpu', 'tokenizer', 'pcisw', 'gpu0', 'gpu1'],
    hops: [{ l: 'cputok', d: 1, t: [0, 0.12] }, { l: 'cputok', d: -1, t: [0.5, 0.6] }, { l: 'swcpu', d: -1, t: [0.6, 0.75] }, { l: 'swgpu0', d: 1, t: [0.75, 1] }, { l: 'swgpu1', d: 1, t: [0.75, 1] }],
    work: [{ c: 'tokenizer', t: [0.12, 0.5], label: '切分並查詞表 → 整數編號' }],
    text: '模型看不懂文字，只看得懂整數編號。分詞器把句子切成 token，每個 token 換成詞表裡的編號，再經 PCIe 複製到兩張 GPU 的高頻寬記憶體（HBM）。本示範用「依詞語切分」的示意方式；真實分詞器多用 BPE 等子詞方法，中文 token 的邊界會不同。' });
  add({ key: 'prefill', ch: 4, title: 'Prefill：整段輸入一起算', sim: [T('S14'), T('S14', 0.4)], dur: 10, color: 'up', panel: 'model', panelView: 'prefill',
    cam: ['gpu0', 'gpu1'],
    hops: [{ l: 'nvlink', d: 1, t: [0.25, 0.4] }, { l: 'nvlink', d: -1, t: [0.25, 0.4] }, { l: 'nvlink', d: 1, t: [0.65, 0.8] }, { l: 'nvlink', d: -1, t: [0.65, 0.8] }],
    work: [{ c: 'gpu0', t: [0, 1], label: 'Prefill：1,200 個 token 一起穿過每一層' }, { c: 'gpu1', t: [0, 1], label: 'Prefill：同一層的另一半' }],
    text: 'Prefill 階段，模型一次處理整段輸入：系統提示加上你的 prompt，共 1,200 個 token（示意），一起一層一層往上算。每一層算出的 K、V 會存進 HBM 成為 KV cache，等一下產生回覆時就不用重算。' });
  add({ key: 'mm1', ch: 4, title: '放大一格：單張 GPU 的乘加', sim: [T('S14', 0.4), T('S14', 0.55)], dur: 18, color: 'up', panel: 'matmul', panelView: 'single', local: { unit: 'ns', span: 58 },
    cam: ['gpu0'], camPad: 120,
    work: [{ c: 'gpu0', t: [0, 1], label: '讀取 → 相乘 → 累加 → 寫出' }],
    text: '把某一層裡的矩陣乘法放大到「一格」：選輸出矩陣的一格，它等於「輸入的一列」和「權重的一欄」逐項相乘再加總。資料從 HBM 分批讀進運算單元，乘完立刻累加，最後寫出。點選其他格子，數字都可以心算回去。' });
  add({ key: 'mm2', ch: 4, title: '同一格切到兩張 GPU', sim: [T('S14', 0.55), T('S14', 0.7)], dur: 18, color: 'up', panel: 'matmul', panelView: 'dual', local: { unit: 'ns', span: 50 },
    cam: ['gpu0', 'gpu1'],
    hops: [{ l: 'nvlink', d: 1, t: [0.64, 0.84] }, { l: 'nvlink', d: -1, t: [0.64, 0.84] }],
    work: [{ c: 'gpu0', t: [0, 0.64], label: '前半段：部分和' }, { c: 'gpu1', t: [0, 0.64], label: '後半段：部分和' }, { c: 'gpu0', t: [0.84, 1], label: '加總 → 寫出' }, { c: 'gpu1', t: [0.84, 1], label: '加總 → 寫出' }],
    text: '沿著「相乘的那個維度」切一半：GPU 0 算前兩項、GPU 1 算後兩項，各得到同一格的一部分。兩邊經高速互連交換部分和再相加，結果和單張 GPU 完全一樣。看時間條：讀資料、計算、等待、交換各佔一段。' });
  add({ key: 'logits', ch: 4, title: '拉回整個模型：選出第一個 token', sim: [T('S14', 0.7), T('S15', 1)], dur: 10, color: 'up', panel: 'logits',
    cam: ['gpu0', 'gpu1'],
    work: [{ c: 'gpu0', t: [0, 0.7], label: '其餘各層' }, { c: 'gpu1', t: [0, 0.7], label: '其餘各層' }, { c: 'gpu0', t: [0.7, 1], label: '輸出層：替每個候選 token 打分數' }],
    text: '剛才那一格只是一層裡、一個矩陣中的一步。真實模型每層有好幾個上千 × 上千的矩陣，要疊幾十層；最後的輸出層替詞表裡每個 token（可能有十萬個）打一個分數，換成機率，選出第一個回覆 token：「天空」。' });
  add({ key: 'decode', ch: 4, title: 'Decode：用 KV cache 接著產生', sim: [T('R1'), T('R1', 1)], dur: 10, color: 'dn', panel: 'model', panelView: 'decode',
    cam: ['gpu0', 'gpu1', 'hcpu', 'pcisw'],
    hops: [{ l: 'swgpu0', d: -1, t: [0, 0.3] }, { l: 'swcpu', d: 1, t: [0.3, 0.5] }],
    work: [{ c: 'hcpu', t: [0.5, 1], label: 'token → 文字 → 串流區塊 → TLS 加密' }, { c: 'gpu0', t: [0.3, 1], label: 'Decode：算第 2 個 token' }, { c: 'gpu1', t: [0.3, 1], label: 'Decode：算第 2 個 token' }],
    text: 'Decode 階段一次只產生一個 token：把剛選出的 token 當新輸入，只算這一個位置，前面所有 token 的 K、V 直接從 KV cache 讀出來用。第一個 token 的編號一送回主機，GPU 就立刻開始算第二個，兩件事同時進行。' });
  // ===================== 五、第一段回覆抵達家中 =====================
  add({ key: 'pack', ch: 5, title: '回覆打包：token、區塊、封包', sim: [T('R2'), T('R2', 1)], dur: 12, color: 'dn', panel: 'chunks',
    cam: ['hcpu', 'snic', 'lb', 'border', 'landb2'],
    hops: [{ l: 'swcpu', d: -1, t: [0, 0.15] }, { l: 'snicsw', d: -1, t: [0.15, 0.3] }, { l: 'lbsnic', d: -1, t: [0.3, 0.5] }, { l: 'borderlb', d: -1, t: [0.5, 0.7] }, { l: 'borderlandb2', d: 1, t: [0.7, 1] }],
    text: '服務端把「天空」編成串流區塊（Server‑Sent Events 格式），用同一條 TLS 連線加密，再分成 TCP/IP 封包。token、區塊、封包不一定一對一：第一個 token 立刻單獨送出；之後每 50 毫秒把累積的 1～2 個 token 合成一個區塊（多對一）；很長的區塊也可能拆成好幾個封包（一對多）。' });
  add({ key: 'back', ch: 5, title: '回程：走另一條海纜', sim: [T('R3'), T('R3', 1)], dur: 10, color: 'dn', panel: 'split',
    cam: ['landb2', 'landb', 'rb', 'metro'],
    hops: [{ l: 'cableb', d: 1, t: [0, 0.78] }, { l: 'landbrb', d: 1, t: [0.78, 0.9] }, { l: 'rbmetro', d: 1, t: [0.9, 1] }],
    text: '回程是示例路線：經美西登陸站 B、海纜 B、骨幹路由器 R‑B。實際網際網路的去程和回程常常不同，因為每個網路各自決定往哪裡送。與此同時，資料中心的 GPU 沒有停，正在一個一個產生後續 token（左側）。' });
  add({ key: 'down', ch: 5, title: 'OLT → ONT：光變電', sim: [T('R4'), T('R4', 1)], dur: 8, color: 'dn', panel: 'split',
    cam: ['metro', 'olt', 'splitter', 'ont'],
    hops: [{ l: 'oltmetro', d: -1, t: [0, 0.3] }, { l: 'splolt', d: -1, t: [0.3, 0.55] }, { l: 'ontfiber', d: -1, t: [0.55, 0.8] }],
    work: [{ c: 'ont', t: [0.8, 1], label: '光 → 電' }],
    convert: [{ c: 'olt', t: [0, 0.4], text: 'OLT：電 → 光（下行 1490 nm）' }, { c: 'ont', t: [0.75, 1], text: 'ONT：光 → 電' }],
    text: '下行方向由 OLT 用另一個波長（1490 nm）廣播給同一條光纖上的所有 ONT，每台 ONT 只收自己的資料，不用等時槽。' });
  if (!wifi) {
    add({ key: 'homein', ch: 5, grp: 'net2', title: '路由器 → 網路線 → 網卡', sim: [T('R5'), T('R6', 1)], dur: 9, color: 'dn', panel: 'split',
      cam: ['ont', 'router', 'rj45', 'nic'],
      hops: [{ l: 'wanont', d: -1, t: [0, 0.15] }, { l: 'cpuwan', d: -1, t: [0.15, 0.25] }, { l: 'lancpu', d: -1, t: [0.42, 0.5] }, { l: 'ethcable', d: -1, t: [0.5, 0.82] }, { l: 'magrj', d: -1, t: [0.82, 0.88] }, { l: 'phymag', d: -1, t: [0.88, 0.94] }, { l: 'macphy', d: -1, t: [0.94, 1] }],
      work: [{ c: 'rcpu', t: [0.25, 0.42], label: 'NAT 對照表：交給 192.168.1.23' }],
      convert: [{ c: 'phy', t: [0.85, 1], text: 'PHY：雙絞線電壓 → 數位位元' }],
      text: '路由器查 NAT 對照表，知道這個回覆屬於你的電腦，經 LAN 埠和網路線送回。PHY 把線上的電壓還原成位元，網卡的 MAC 檢查無誤後收下。' });
  } else {
    add({ key: 'homein', ch: 5, grp: 'net2', title: '路由器 → 無線電波 → Wi‑Fi 卡', sim: [T('R5'), T('R6', 1)], dur: 10, color: 'dn', panel: 'split',
      cam: ['ont', 'router', 'antpc', 'wifinic'],
      hops: [{ l: 'wanont', d: -1, t: [0, 0.12] }, { l: 'cpuwan', d: -1, t: [0.12, 0.2] }, { l: 'apcpu', d: -1, t: [0.32, 0.4] }, { l: 'radio', d: -1, t: [0.6, 0.82] }, { l: 'rfant', d: -1, t: [0.82, 0.9] }, { l: 'wifirf', d: -1, t: [0.9, 1] }],
      work: [{ c: 'rcpu', t: [0.2, 0.32], label: 'NAT 對照表：交給 192.168.1.23' }, { c: 'ap', t: [0.4, 0.6], label: '等空檔後發射' }],
      convert: [{ c: 'ap', t: [0.45, 0.65], text: '基地台：數位資料 → 電磁波' }, { c: 'antpc', t: [0.8, 1], text: '天線：電磁波 → 導線電流' }],
      text: '路由器查 NAT 對照表後交給基地台。基地台同樣先聽頻道再發射；電腦的天線收到電磁波，射頻電路放大解調，Wi‑Fi 卡解開無線加密、檢查無誤後收下。' });
  }
  add({ key: 'hostin', ch: 5, title: 'DMA 寫入記憶體、CPU 解密排版', sim: [T('R7'), T('R8', 1)], dur: 10, color: 'dn', panel: 'bytes', panelView: 'home-in',
    cam: [nicId, 'pch', 'cpu', 'dram'],
    hops: [{ l: pcieId, d: -1, t: [0, 0.15] }, { l: 'pcieup', d: 1, t: [0.15, 0.22] }, { l: 'dmi', d: 1, t: [0.22, 0.35] }, { l: 'membus', d: -1, t: [0.35, 0.45] }, { l: 'membus', d: 1, t: [0.5, 0.58] }],
    work: [{ c: nicId, t: [0, 0.1], label: 'DMA 寫入' }, { c: 'cpu', t: [0.58, 1], label: '中斷 → TCP 重組 → TLS 解密 → 解析串流 → 排版' }],
    text: '網卡用 DMA 把收到的封包直接寫進記憶體，再發中斷。CPU 組回 TCP 資料流、用 TLS 解密，瀏覽器才看到明文「天空」，把它加進對話畫面並排版。' });
  add({ key: 'screen', ch: 5, title: '第一段文字出現！', sim: [T('R9'), T('R9', 1)], dur: 9, color: 'dn', panel: 'split',
    cam: ['cpu', 'hdmi', 'monitor'],
    hops: [{ l: 'cpuhdmi', d: 1, t: [0.55, 0.8] }, { l: 'hdmicable', d: 1, t: [0.8, 0.97] }],
    work: [{ c: 'cpu', t: [0, 0.55], label: '等下一次畫面更新' }, { c: 'monitor', t: [0.97, 1], label: '第一段文字出現' }],
    text: '畫面不是隨時都在改：60 Hz 的螢幕每 16.7 毫秒才換一張。新畫面在下一次更新時由內顯經 HDMI 送出，你終於看到「天空」。注意左邊：資料中心這時已經又算好好幾個 token 了。' });
  add({ key: 'stream', ch: 5, title: '後續串流：一段一段抵達', sim: [T('R9', 1), tEnd], dur: 16, color: 'dn', panel: 'split',
    cam: ['all'],
    hops: [0, 1, 2, 3, 4, 5].flatMap((i) => [{ l: 'cableb', d: 1, t: [i * 0.15, i * 0.15 + 0.12] }, { l: wifi ? 'radio' : 'ethcable', d: -1, t: [i * 0.15 + 0.08, i * 0.15 + 0.14] }]),
    work: [{ c: 'gpu0', t: [0, 0.92], label: 'Decode 持續產生' }, { c: 'gpu1', t: [0, 0.92], label: 'Decode 持續產生' }, { c: 'monitor', t: [0, 1], label: '文字逐段出現' }],
    text: '之後就是兩條平行的流水線：資料中心每約 30 毫秒產生一個 token，每 50 毫秒包成一個區塊送出；家裡每收到一個區塊就多顯示一段。每一段都要走同樣的回程，但彼此重疊進行，所以文字看起來是連續長出來的。' });
  add({ key: 'end', ch: 5, title: '總結：你的這次等待', sim: [tEnd, tEnd], dur: 6, color: 'dn', panel: 'summary', cam: ['all'],
    text: '從按下 Enter 到第一段文字出現的總等待時間，以及每個階段的耗時，都在右側的總結。換成另一種連線方式再跑一次，比較看看差在哪裡。' });

  // 教學時間
  let tt = 0;
  steps.forEach((s, i) => { s.i = i; s.p0 = tt; tt += s.dur; s.p1 = tt; });
  const parallel = [
    { name: 'GPU 忙別人的請求', cat: 'dc', t0: st.S12.t0, t1: st.S12.t1 },
    { name: 'Decode 後續 token', cat: 'gpu', t0: tFirstToken, t1: tokTimes[tokTimes.length - 1] + DECODE_MS },
    { name: '後續區塊回家', cat: 'screen', t0: chunks[1] ? chunks[1].flush : tFirstShown, t1: tEnd - 20 },
  ];
  return { mode, stages, st, steps, total: tt, tFirstToken, tFirstShown, returnLatency, tokTimes, chunks, tEnd, parallel };
}

export const CHAPTERS = ['', '家用電腦與主機板', '有線與 Wi‑Fi', '家中路由器到資料中心', '資料中心與多 GPU 推論', '第一段回覆抵達家中'];
