// 世界座標中的元件與連線（示意拓撲，不依比例）
// 元件：{ id, x, y, w, h, label, sub, kind, parent, info }
// 連線：{ id, a, b, pts, media, len (示意長度說明), info }
// media：trace（板上差動走線）、bus（記憶體匯流排）、cable（雙絞線）、usb（USB 線）、
//        hdmi、radio（無線電波）、fiber（光纖）、chip（晶片內部 / 軟體）

export const WORLD = { w: 4620, h: 1500 };

export const ZONES = [
  { id: 'z-home', x: 20, y: 30, w: 2290, h: 1440, label: '家裡', sub: '示例：桌上型電腦＋整合型無線路由器＋光纖到府' },
  { id: 'z-board', x: 640, y: 70, w: 900, h: 1020, label: '示例主機板架構（ATX 桌上型）', sub: 'CPU 直連 DDR5；USB、乙太網路、M.2 Wi‑Fi 經晶片組 PCH 以 PCIe 連線', kind: 'board' },
  { id: 'z-isp', x: 2350, y: 330, w: 820, h: 1140, label: '電信商網路（台灣，示意）', sub: '接取 → 都會 → 骨幹 → 海纜登陸站' },
  { id: 'z-ocean', x: 3180, y: 300, w: 300, h: 1170, label: '太平洋海底光纜', sub: '示意，不依比例', kind: 'ocean' },
  { id: 'z-dc', x: 3500, y: 30, w: 1100, h: 1440, label: '資料中心（示意：美國西岸）', sub: '去程海纜約 11,000 km、回程約 12,000 km（假設）' },
  { id: 'z-server', x: 3960, y: 110, w: 610, h: 1320, label: '推論伺服器（示意：1 台主機＋2 張 GPU）', sub: '', kind: 'server' },
];

export const COMPS = [
  // ---- 桌面 ----
  { id: 'monitor', x: 40, y: 90, w: 560, h: 360, label: '螢幕', kind: 'monitor', info: '顯示瀏覽器畫面。螢幕大約每 1/60 秒更新一次（60 Hz），新文字要等下一次更新才看得到。' },
  { id: 'keyboard', x: 60, y: 540, w: 520, h: 170, label: '鍵盤', kind: 'keyboard', info: '按下按鍵時，按鍵下的開關接通。鍵盤裡的小控制器每隔幾毫秒掃描一次按鍵矩陣，並等待訊號穩定（去彈跳）。' },
  { id: 'kbmcu', x: 470, y: 560, w: 96, h: 44, label: '鍵盤控制器', kind: 'chip', parent: 'keyboard', info: '掃描按鍵矩陣，把「Enter 被按下」包成 USB HID 報告，等電腦來輪詢時送出。' },
  { id: 'enterkey', x: 486, y: 626, w: 80, h: 60, label: 'Enter', kind: 'key', parent: 'keyboard' },
  // ---- 主機板 ----
  { id: 'cpu', x: 940, y: 150, w: 250, h: 230, label: 'CPU', sub: '核心＋記憶體控制器＋內顯', kind: 'cpu', info: '執行作業系統、瀏覽器與網路堆疊。記憶體控制器內建在 CPU 裡，直接連到 DDR5 記憶體。' },
  { id: 'dram', x: 1270, y: 120, w: 130, h: 330, label: 'DDR5 記憶體', sub: '2 條', kind: 'dram', info: '存放程式與資料：已輸入的 prompt 字串、加密後要送出的封包、收到的回覆，都暫放在這裡。' },
  { id: 'pch', x: 980, y: 610, w: 260, h: 190, label: '晶片組 PCH', kind: 'pch', info: '晶片組把 USB、網路、Wi‑Fi 等周邊集中起來，再經 DMI（類似 PCIe 的高速連線）接到 CPU。' },
  { id: 'usbc', x: 995, y: 680, w: 105, h: 50, label: 'USB 控制器', kind: 'sub', parent: 'pch', info: 'USB 主控端：每隔固定時間輪詢鍵盤，收到 HID 報告後用中斷通知 CPU。' },
  { id: 'pcieport', x: 1120, y: 680, w: 105, h: 50, label: 'PCIe 埠', kind: 'sub', parent: 'pch', info: 'PCIe 根埠：網卡和 Wi‑Fi 卡都從這裡接出去。有線與 Wi‑Fi 的路徑從這裡分開。' },
  { id: 'nic', x: 960, y: 880, w: 140, h: 90, label: '乙太網路控制器', sub: 'MAC', kind: 'chip', mode: 'wired', info: '網卡的 MAC：管理傳送／接收佇列，用 DMA 自己到記憶體讀寫資料，再交給 PHY。' },
  { id: 'phy', x: 850, y: 885, w: 80, h: 80, label: 'PHY', kind: 'chip', mode: 'wired', info: '實體層晶片：把數位位元轉成雙絞線上的多階電壓（1000BASE‑T 用 PAM‑5、4 對線同時傳），收的時候反過來。' },
  { id: 'magnet', x: 760, y: 890, w: 66, h: 70, label: '隔離變壓器', kind: 'chip', mode: 'wired', info: '用磁耦合傳遞訊號，同時把電腦和網路線兩邊的電隔開，保護電路、減少雜訊。' },
  { id: 'rj45', x: 650, y: 885, w: 80, h: 80, label: 'RJ45', kind: 'port', mode: 'wired', info: '網路線接頭，8 根針腳對應 4 對雙絞線。' },
  { id: 'wifinic', x: 960, y: 990, w: 150, h: 66, label: '無線網路介面', sub: 'M.2 Wi‑Fi 卡（MAC／基頻）', kind: 'chip', mode: 'wifi', info: 'Wi‑Fi 卡的數位部分：用 DMA 讀取資料、加上 802.11 標頭、決定何時發射，再交給射頻電路。' },
  { id: 'rf', x: 840, y: 990, w: 96, h: 66, label: '射頻電路', sub: '5 GHz', kind: 'chip', mode: 'wifi', info: '把數位基頻訊號調變到 5 GHz 的無線電頻率並放大（發射），或把天線收到的微弱訊號放大、解調（接收）。' },
  { id: 'antpc', x: 690, y: 1110, w: 60, h: 60, label: '天線', kind: 'antenna', mode: 'wifi', info: '把導線裡來回振盪的電流轉成在空間中傳播的電磁波，接收時反過來。' },
  { id: 'usbport', x: 650, y: 650, w: 70, h: 46, label: 'USB 埠', kind: 'port', info: '鍵盤經 USB 線接到這裡，再沿主機板走線到 PCH 裡的 USB 控制器。' },
  { id: 'hdmi', x: 650, y: 760, w: 70, h: 46, label: 'HDMI', kind: 'port', info: '顯示輸出：CPU 內顯畫好畫面後，經這裡送到螢幕。' },
  // ---- 家用網路 ----
  { id: 'router', x: 1640, y: 1080, w: 380, h: 300, label: '家用無線路由器', sub: '基地台（AP）＋路由器 整合在同一台', kind: 'device', info: '常見的家用設備把「無線基地台」和「路由器」做在一起：基地台負責無線電收發，路由器負責 NAT 與決定往哪裡送。' },
  { id: 'ap', x: 1660, y: 1120, w: 150, h: 66, label: '無線基地台 AP', sub: '射頻電路＋天線', kind: 'sub', parent: 'router', mode: 'wifi', info: '基地台的天線收到電磁波，射頻電路把它轉回數位資料，交給路由器部分。' },
  { id: 'lan', x: 1660, y: 1290, w: 90, h: 60, label: 'LAN 埠', kind: 'sub', parent: 'router', mode: 'wired', info: '家裡電腦接網路線的地方，後面接交換晶片。' },
  { id: 'rcpu', x: 1830, y: 1180, w: 170, h: 90, label: '路由器 CPU', sub: 'NAT・查路由表・轉送', kind: 'sub', parent: 'router', info: '有線與無線兩條路在這裡匯合。它把內部位址 192.168.1.23 改成對外的 203.0.113.25（NAT），再往 WAN 送。' },
  { id: 'wan', x: 1910, y: 1300, w: 90, h: 60, label: 'WAN 埠', kind: 'sub', parent: 'router', info: '接往光纖網路終端（ONT）。' },
  { id: 'ont', x: 2100, y: 1200, w: 170, h: 120, label: '光纖網路終端 ONT', sub: '電 ↔ 光', kind: 'device', info: '把乙太網路的電訊號轉成光（上行 1310 nm），收的時候把光（下行 1490 nm）轉回電。上行要等 OLT 分配的時槽才能發光（GPON）。' },
  // ---- 電信商 ----
  { id: 'splitter', x: 2400, y: 1300, w: 90, h: 60, label: '分光器', kind: 'small', info: '被動元件：把一條光纖分給附近多戶人家共用，沒有電源。' },
  { id: 'olt', x: 2400, y: 1040, w: 190, h: 100, label: 'OLT 光線路終端', sub: '電信機房・光 ↔ 電', kind: 'device', info: '電信機房裡的設備，同時服務很多戶 ONT：把光訊號轉回電，送進都會網路。' },
  { id: 'metro', x: 2400, y: 760, w: 190, h: 100, label: '都會匯聚路由器', kind: 'router', info: '把一區很多用戶的流量匯集起來，往骨幹網路送。' },
  { id: 'ra', x: 2700, y: 480, w: 190, h: 100, label: '骨幹路由器 R‑A', sub: '去程（示意）', kind: 'router', info: '本示範停下來檢查封包的地方：看 IP 目的位址查路由表，換上新的鏈路層標頭再送出。' },
  { id: 'rb', x: 2700, y: 1040, w: 190, h: 100, label: '骨幹路由器 R‑B', sub: '回程（示意）', kind: 'router', info: '回程走的另一台路由器。網際網路的去程與回程路線常常不同。' },
  { id: 'landa', x: 2970, y: 380, w: 180, h: 86, label: '海纜登陸站 A', kind: 'device', info: '海底光纜上岸的地方，光訊號在這裡進出海纜系統。' },
  { id: 'landb', x: 2970, y: 1180, w: 180, h: 86, label: '海纜登陸站 B', kind: 'device', info: '回程使用的另一條海纜（示意）。' },
  // ---- 資料中心 ----
  { id: 'landa2', x: 3510, y: 380, w: 170, h: 86, label: '美西登陸站 A', kind: 'device' },
  { id: 'landb2', x: 3510, y: 1180, w: 170, h: 86, label: '美西登陸站 B', kind: 'device' },
  { id: 'border', x: 3720, y: 600, w: 200, h: 90, label: '邊界路由器', sub: '資料中心入口', kind: 'router', info: '資料中心對外的大門路由器。' },
  { id: 'lb', x: 3720, y: 780, w: 200, h: 90, label: '負載平衡器', kind: 'router', info: '把大量請求分給不同的伺服器。' },
  { id: 'snic', x: 3990, y: 790, w: 170, h: 80, label: '資料中心網卡', sub: '100 GbE', kind: 'chip', info: '伺服器的高速網卡，同樣用 DMA 把收到的資料搬進主機記憶體。' },
  { id: 'hcpu', x: 4200, y: 400, w: 200, h: 200, label: '主機 CPU', kind: 'cpu', info: '執行服務端點程式與分詞器。' },
  { id: 'endpoint', x: 4190, y: 300, w: 220, h: 60, label: '服務端點', sub: 'TLS 解密・API', kind: 'soft', info: '這裡是加密連線的另一端：TLS 在這裡解開，服務端才看得到 prompt 明文。' },
  { id: 'tokenizer', x: 4190, y: 640, w: 220, h: 60, label: '分詞器', sub: '文字 → token', kind: 'soft', info: '把文字切成 token 並換成整數編號，模型只看得懂這些編號。' },
  { id: 'hmem', x: 4440, y: 380, w: 100, h: 330, label: '主機記憶體', kind: 'dram', info: '伺服器的 DRAM：收到的請求、token 編號都先放這裡，再經 PCIe 複製到 GPU。' },
  { id: 'pcisw', x: 4200, y: 820, w: 200, h: 64, label: 'PCIe 交換器', kind: 'chip', info: '把 CPU、網卡與多張 GPU 連在一起。' },
  { id: 'gpu0', x: 3990, y: 1000, w: 250, h: 300, label: 'GPU 0', sub: '運算單元＋HBM', kind: 'gpu', info: 'GPU 有上萬個運算單元，旁邊堆疊著高頻寬記憶體 HBM，模型權重和 KV cache 都放在 HBM。' },
  { id: 'gpu1', x: 4300, y: 1000, w: 250, h: 300, label: 'GPU 1', sub: '運算單元＋HBM', kind: 'gpu', info: '模型太大時會切到多張 GPU，各算一部分，再經高速互連交換結果。' },
];

// 連線：pts 為折線；方向 a→b 為「正向」
export const LINKS = [
  { id: 'enterscan', a: 'enterkey', b: 'kbmcu', media: 'chip', pts: [[526, 626], [526, 604]] },
  { id: 'usbcable', a: 'kbmcu', b: 'usbport', media: 'usb', pts: [[566, 582], [610, 582], [610, 673], [650, 673]] },
  { id: 'usbtrace', a: 'usbport', b: 'usbc', media: 'trace', len: 12, pts: [[720, 673], [860, 673], [860, 705], [995, 705]] },
  { id: 'dmi', a: 'pch', b: 'cpu', media: 'trace', len: 8, pts: [[1080, 612], [1080, 380]] },
  { id: 'membus', a: 'dram', b: 'cpu', media: 'bus', pts: [[1270, 265], [1190, 265]] },
  { id: 'usbup', a: 'usbc', b: 'pch', media: 'chip', pts: [[1047, 680], [1047, 650], [1075, 650], [1075, 612]] },
  { id: 'pcieup', a: 'pcieport', b: 'pch', media: 'chip', pts: [[1172, 680], [1172, 650], [1085, 650], [1085, 612]] },
  { id: 'pcienic', a: 'pcieport', b: 'nic', media: 'trace', len: 15, mode: 'wired', pts: [[1172, 730], [1172, 840], [1030, 840], [1030, 880]] },
  { id: 'macphy', a: 'nic', b: 'phy', media: 'trace', len: 3, mode: 'wired', pts: [[960, 925], [930, 925]] },
  { id: 'phymag', a: 'phy', b: 'magnet', media: 'trace', len: 2, mode: 'wired', pts: [[850, 925], [826, 925]] },
  { id: 'magrj', a: 'magnet', b: 'rj45', media: 'trace', len: 1, mode: 'wired', pts: [[760, 925], [730, 925]] },
  { id: 'ethcable', a: 'rj45', b: 'lan', media: 'cable', mode: 'wired', pts: [[650, 925], [612, 925], [612, 1430], [1705, 1430], [1705, 1350]] },
  { id: 'pciewifi', a: 'pcieport', b: 'wifinic', media: 'trace', len: 18, mode: 'wifi', pts: [[1205, 730], [1205, 1023], [1110, 1023]] },
  { id: 'wifirf', a: 'wifinic', b: 'rf', media: 'trace', len: 2, mode: 'wifi', pts: [[960, 1023], [936, 1023]] },
  { id: 'rfant', a: 'rf', b: 'antpc', media: 'cable', mode: 'wifi', pts: [[840, 1023], [720, 1023], [720, 1110]] },
  { id: 'radio', a: 'antpc', b: 'ap', media: 'radio', mode: 'wifi', pts: [[720, 1140], [1200, 1140], [1735, 1080], [1735, 1120]] },
  { id: 'apcpu', a: 'ap', b: 'rcpu', media: 'chip', mode: 'wifi', pts: [[1810, 1153], [1915, 1153], [1915, 1180]] },
  { id: 'lancpu', a: 'lan', b: 'rcpu', media: 'chip', mode: 'wired', pts: [[1750, 1320], [1790, 1320], [1790, 1225], [1830, 1225]] },
  { id: 'cpuwan', a: 'rcpu', b: 'wan', media: 'chip', pts: [[1955, 1270], [1955, 1300]] },
  { id: 'wanont', a: 'wan', b: 'ont', media: 'cable', pts: [[2000, 1330], [2050, 1330], [2050, 1260], [2100, 1260]] },
  { id: 'ontfiber', a: 'ont', b: 'splitter', media: 'fiber', pts: [[2270, 1290], [2340, 1290], [2340, 1330], [2400, 1330]] },
  { id: 'splolt', a: 'splitter', b: 'olt', media: 'fiber', pts: [[2445, 1300], [2445, 1140]] },
  { id: 'oltmetro', a: 'olt', b: 'metro', media: 'fiber', pts: [[2495, 1040], [2495, 860]] },
  { id: 'metrora', a: 'metro', b: 'ra', media: 'fiber', pts: [[2590, 790], [2640, 790], [2640, 530], [2700, 530]] },
  { id: 'ralanda', a: 'ra', b: 'landa', media: 'fiber', pts: [[2890, 530], [2930, 530], [2930, 423], [2970, 423]] },
  { id: 'cablea', a: 'landa', b: 'landa2', media: 'fiber', pts: [[3150, 423], [3230, 360], [3330, 340], [3430, 360], [3510, 423]] },
  { id: 'landa2border', a: 'landa2', b: 'border', media: 'fiber', pts: [[3680, 423], [3700, 423], [3700, 630], [3720, 630]] },
  { id: 'borderlb', a: 'border', b: 'lb', media: 'fiber', pts: [[3820, 690], [3820, 780]] },
  { id: 'lbsnic', a: 'lb', b: 'snic', media: 'fiber', pts: [[3920, 825], [3990, 825]] },
  { id: 'snicsw', a: 'snic', b: 'pcisw', media: 'trace', pts: [[4160, 850], [4200, 850]] },
  { id: 'swcpu', a: 'pcisw', b: 'hcpu', media: 'trace', pts: [[4300, 820], [4300, 600]] },
  { id: 'cpuhmem', a: 'hcpu', b: 'hmem', media: 'bus', pts: [[4400, 470], [4440, 470]] },
  { id: 'cpuep', a: 'hcpu', b: 'endpoint', media: 'chip', pts: [[4260, 400], [4260, 360]] },
  { id: 'cputok', a: 'hcpu', b: 'tokenizer', media: 'chip', pts: [[4340, 600], [4340, 640]] },
  { id: 'swgpu0', a: 'pcisw', b: 'gpu0', media: 'trace', pts: [[4240, 884], [4240, 940], [4115, 940], [4115, 1000]] },
  { id: 'swgpu1', a: 'pcisw', b: 'gpu1', media: 'trace', pts: [[4360, 884], [4360, 940], [4425, 940], [4425, 1000]] },
  { id: 'nvlink', a: 'gpu0', b: 'gpu1', media: 'nvlink', pts: [[4240, 1150], [4300, 1150]] },
  // 回程專用
  { id: 'borderlandb2', a: 'border', b: 'landb2', media: 'fiber', pts: [[3870, 690], [3870, 730], [3740, 730], [3740, 1223], [3680, 1223]] },
  { id: 'cableb', a: 'landb2', b: 'landb', media: 'fiber', pts: [[3510, 1223], [3430, 1280], [3330, 1300], [3230, 1280], [3150, 1223]] },
  { id: 'landbrb', a: 'landb', b: 'rb', media: 'fiber', pts: [[2970, 1223], [2930, 1223], [2930, 1090], [2890, 1090]] },
  { id: 'rbmetro', a: 'rb', b: 'metro', media: 'fiber', pts: [[2700, 1090], [2650, 1090], [2650, 830], [2590, 830]] },
  { id: 'cpuhdmi', a: 'cpu', b: 'hdmi', media: 'trace', pts: [[940, 340], [800, 340], [800, 783], [720, 783]] },
  { id: 'hdmicable', a: 'hdmi', b: 'monitor', media: 'hdmi', pts: [[650, 783], [625, 783], [625, 300], [600, 300]] },
];

export const compById = Object.fromEntries(COMPS.map((c) => [c.id, c]));
export const linkById = Object.fromEntries(LINKS.map((l) => [l.id, l]));

// 主機板上可以放探針的差動走線（示意長度，公分）
export const PROBE_TRACES = {
  pcienic: { name: 'PCIe ×1 傳送差動對（PCH → 乙太網路控制器）', len: 15 },
  pciewifi: { name: 'PCIe ×1 傳送差動對（PCH → M.2 Wi‑Fi 卡）', len: 18 },
  usbtrace: { name: 'USB D+／D− 差動對（USB 埠 → PCH）', len: 12 },
  dmi: { name: 'DMI 差動對（PCH ↔ CPU）', len: 8 },
};
export const V_TRACE = 15; // 假設：板上走線的訊號傳播速度 15 cm/ns（約光速的一半）
