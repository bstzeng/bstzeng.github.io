// 導覽模式：五條路線
import { AU, LY, C, v3, vadd, vsub, vscale, vlen, vnorm, vcross, fmtDuration, fmtDist } from './astro.js';

export const TOURS = [
  {
    id: 'grand', name: '太陽系大旅行', time: '約 6 分鐘', desc: '從地球出發，依序拜訪太陽和八大行星，最後抵達冥王星。',
    steps: [
      { go: 'earth', title: '地球', text: '我們的出發點。注意看夜晚那一側的城市燈光。地球到月球之間的空隙，可以排進太陽系其他七顆行星。' },
      { go: 'moon', title: '月球', text: '38 萬公里外的月球。光從地球到這裡只要 1.3 秒，阿波羅太空人卻飛了 3 天。' },
      { go: 'sun', title: '太陽', text: '太陽占了太陽系 99.86% 的質量。它的直徑是地球的 109 倍，可以裝進 130 萬個地球。' },
      { go: 'mercury', title: '水星', text: '最靠近太陽的行星，白天 430°C，夜晚 −180°C。' },
      { go: 'venus', title: '金星', text: '濃厚的二氧化碳大氣讓表面高達 465°C，比水星還熱。' },
      { go: 'mars', title: '火星', text: '紅色來自鐵鏽。光從太陽到這裡要 12.7 分鐘。' },
      { go: 'jupiter', title: '木星', text: '從火星到木星，距離一下子變成原來的三倍多：這就是外太陽系的尺度。木星的質量是其他行星加起來的 2.5 倍。' },
      { go: 'saturn', title: '土星', text: '土星環寬 28 萬公里，卻大多只有 10 公尺厚。光從太陽到這裡要 80 分鐘。' },
      { go: 'uranus', title: '天王星', text: '躺著自轉的冰巨星。從土星到這裡，距離又翻了一倍。' },
      { go: 'neptune', title: '海王星', text: '光要走 4 小時 10 分才到這裡。它被發現至今，才剛繞太陽一圈。' },
      { go: 'pluto', title: '冥王星', text: '心形的氮冰平原。太陽在這裡只是一顆很亮的星星。這趟旅程你飛了 59 億公里，但離最近的恆星還有 7000 倍遠。' },
    ],
  },
  {
    id: 'humans', name: '人類的足跡', time: '約 4 分鐘', desc: '國際太空站、阿波羅 11 號、火星探測車、韋伯太空望遠鏡，一路到人類飛得最遠的航海家 1 號。',
    steps: [
      { go: 'iss', title: '國際太空站', text: '人類在太空中最大的建築，從 2000 年起從未斷過人。它離地面只有 420 公里，大約是台北到高雄的距離。' },
      { go: 'apollo11', title: '寧靜海', text: '1969 年 7 月 20 日，人類第一次踏上另一個世界。' },
      { land: 'apollo11', title: '站在月球上', text: '從阿波羅 11 號登陸點看出去。地球懸在黑色的天空中，幾乎不會移動。', hold: 9 },
      { go: 'perseverance', title: '毅力號', text: '人類的機器人正在火星的古老湖床上尋找生命的痕跡。訊號從這裡傳回地球要好幾分鐘。' },
      { land: 'mars', title: '火星表面', text: '奶油糖色的天空。小小的火衛一正掛在天上。', hold: 9 },
      { go: 'jwst', title: '韋伯太空望遠鏡', text: '在離地球 150 萬公里的 L2 點，遮陽罩永遠擋住太陽，讓望遠鏡冷到 −233°C。' },
      { go: 'voyager1', title: '航海家 1 號', text: '1977 年出發，現在離太陽約 170 AU，訊號要 23 小時以上才能傳回地球。回頭看：整個太陽系縮成了一顆亮星。即使是它，也要 7 萬年才能飛到比鄰星的距離。' },
    ],
  },
  {
    id: 'light', name: '光的速度', time: '約 2 分鐘', desc: '用真正的光速，從太陽表面出發。看光要花多久，才能抵達地球、海王星，以及最近的恆星。',
    steps: [{ light: true, title: '以光速前進', text: '我們以每秒 30 萬公里的光速，從太陽表面出發。為了看得下去，時間會逐段加速（行星的位置在這段旅程中暫停）。' }],
  },
  {
    id: 'neighbors', name: '最近的鄰居', time: '約 5 分鐘', desc: '離開太陽系，依距離造訪 20 光年內的恆星。注意看星座如何變形。',
    steps: [
      { go: 'sun', title: '出發：太陽', text: '這是我們的恆星。接下來要飛的距離，會讓太陽系看起來像一個點。', cons: true },
      { go: 'proximastar', title: '比鄰星（4.25 光年）', text: '離太陽最近的恆星，一顆暗紅的小紅矮星。它的行星比鄰星 b 位在可居住帶裡。', cons: true },
      { go: 'alphacena', title: '半人馬座α A、B（4.37 光年）', text: '兩顆和太陽很像的恆星互相繞轉。打開星座連線回頭看：太陽是仙后座裡一顆多出來的 0.5 等亮星，讓仙后座的 W 變成了「/W」。', cons: true, lookBack: 'sun' },
      { go: 'barnardstar', title: '巴納德星（5.96 光年）', text: '天空中移動得最快的恆星，有 4 顆小行星。', cons: true },
      { go: 'wolf359star', title: '沃夫 359（7.86 光年）', text: '又小又暗的紅矮星。宇宙裡大多數的恆星，其實都是這種紅矮星。', cons: true },
      { go: 'siriusa', title: '天狼星（8.6 光年）', text: '夜空最亮的恆星，和它的白矮星伴星。白矮星只有地球大小，卻有太陽的質量。', cons: true },
      { go: 'epseristar', title: '波江座ε（10.5 光年）', text: '一顆年輕的恆星，周圍有像太陽系一樣的塵埃環和一顆巨行星。', cons: true },
      { go: 'tauceti_star', title: '鯨魚座τ（11.9 光年）', text: '最近的單顆類太陽恆星之一，可能有四顆行星。', cons: true },
      { go: 'altairstar', title: '牛郎星（16.7 光年）', text: '自轉快到被甩成扁球的恆星。從這裡回頭看，太陽已經是一顆肉眼勉強可見的暗星。', cons: true, lookBack: 'sun' },
    ],
  },
  {
    id: 'scale', name: '尺度的階梯', time: '約 2 分鐘', desc: '從國際太空站往外拉遠，每一步距離放大 10 倍，直到看見附近的恆星。',
    steps: [{ scale: true, title: '每一步放大 10 倍', text: '' }],
  },
];

const SCALE_STEPS = [
  [-1, '100 公尺', '國際太空站，和一座足球場差不多大。'],
  [0, '1 公里', '太空站變成一個小點，下面是地球。'],
  [2, '100 公里', '雲層和地表的細節。太空站的高度是 420 公里。'],
  [3, '1,000 公里', '開始看出地球表面的弧度。'],
  [4, '1 萬公里', '整顆地球。它的直徑是 12,742 公里。'],
  [5, '10 萬公里', '地球變成一顆藍色的球。'],
  [6, '100 萬公里', '月球的軌道（38 萬公里）。光走這段只要 1.3 秒。'],
  [7, '1,000 萬公里', '地球和月球縮成兩個點。'],
  [8, '1 億公里', '內行星的軌道：水星、金星、地球。太陽離地球 1.5 億公里（1 AU）。'],
  [9, '10 億公里', '火星和木星的軌道。木星離太陽 7.8 億公里。'],
  [10, '100 億公里', '整個行星系統：海王星在 45 億公里外，光要走 4 小時。'],
  [11, '1,000 億公里', '航海家 1 號在大約 250 億公里外，是人類飛得最遠的東西。'],
  [12, '1 兆公里', '整個太陽系縮成一個點。'],
  [13, '10 兆公里', '約 1 光年。這裡是歐特雲：數以兆計的冰冷彗星。'],
  [14, '100 兆公里', '約 10 光年。附近的恆星：比鄰星、天狼星、巴納德星…'],
  [15, '1,000 兆公里', '約 100 光年。我們的「附近」，在銀河系裡只是一小塊。銀河系寬 10 萬光年。'],
];

export class TourRunner {
  constructor(app) {
    this.app = app;
    this.tour = null;
  }

  start(id) {
    this.tour = TOURS.find((t) => t.id === id);
    this.i = -1;
    this.app.setTimeRate(1);
    this.next();
  }

  stop() {
    if (!this.tour) return;
    const app = this.app;
    if (this.light || this.scale) { app.ship.mode = 'manual'; app.ship.setRef(app.ship.findRef()); app.freezeTime = false; }
    this.light = this.scale = null;
    if (app.landing.active) app.closeLanding();
    this.tour = null;
    app.ui.narrate(null);
    app.setConstellations(app.prefs.cons);
  }

  next() {
    const app = this.app;
    if (app.landing.active) app.closeLanding();
    this.i++;
    if (!this.tour || this.i >= this.tour.steps.length) { this.finish(); return; }
    const st = this.tour.steps[this.i];
    this.hold = 0;
    this.arrived = false;
    const label = `${this.tour.name} · ${this.i + 1}/${this.tour.steps.length}`;
    app.ui.narrate({ label, title: st.title, text: st.text });
    app.setConstellations(st.cons ? true : app.prefs.cons);
    if (st.go) {
      const b = app.world.byId[st.go];
      app.selectTarget(b);
      app.flyTo(b, { onArrive: () => { this.arrived = true; if (st.lookBack) app.lookBackAt(app.world.byId[st.lookBack]); } });
    } else if (st.land) {
      const b = app.world.byId[st.land];
      app.openLanding(b);
      this.arrived = true;
    } else if (st.light) this.startLight();
    else if (st.scale) this.startScale();
  }

  finish() {
    const name = this.tour ? this.tour.name : '';
    this.stop();
    this.app.ui.toast(`「${name}」導覽結束，你可以自由飛行了`);
  }

  update(dt) {
    if (!this.tour) return;
    const st = this.tour.steps[this.i];
    if (!st) return;
    if (this.light) return this.updateLight(dt);
    if (this.scale) return this.updateScale(dt);
    if (this.arrived) {
      this.hold += dt;
      if (this.hold > (st.hold || 9)) this.next();
    }
  }

  // ---- 光的速度 ----
  startLight() {
    const app = this.app;
    const w = app.world;
    app.freezeTime = true;
    const sun = w.sun, earth = w.byId.earth, prox = w.byId.proximastar;
    const dir = vnorm(vsub(earth.pos, sun.pos));
    // 稍微偏一點，讓光線從地球旁邊經過
    const side = vnorm(vcross(dir, v3(0, 1, 0)));
    const d2 = vnorm(vadd(dir, vscale(side, 0.00025)));
    this.light = { t: 0, start: vadd(sun.pos, vscale(d2, sun.R * 1.02)), dir: d2, proxDir: vnorm(vsub(prox.pos, sun.pos)), marks: 0, R0: sun.R * 1.02 };
    app.ship.mode = 'script';
    app.ship.setRef(null);
    app.ui.toast('出發！以光速前進');
  }

  updateLight(dt) {
    const L = this.light;
    const app = this.app;
    const ship = app.ship;
    // 光行進的「遊戲內秒數」，每段使用不同的時間倍率
    const lt = L.t; // 已經過的光行時間（秒）
    const segs = [[0, 30], [8.5 * 60, 160], [45 * 60, 700], [4.3 * 3600, 4200], [24 * 3600, 3.3e6], [0.5 * 365.25 * 86400, 9e6]];
    let rate = segs[0][1];
    for (const [t0, r] of segs) if (lt >= t0) rate = r;
    L.rate = rate;
    L.t += dt * rate;
    const dist = L.R0 + C * L.t;
    let pos;
    const sun = app.world.sun;
    const AUd = 200 * AU;
    if (dist < AUd) pos = vadd(sun.pos, vscale(L.dir, dist));
    else {
      // 離開太陽系後轉向比鄰星
      const k = Math.min(1, (dist - AUd) / (5000 * AU));
      const d = vnorm(vadd(vscale(L.dir, 1 - k), vscale(L.proxDir, k)));
      pos = vadd(sun.pos, vscale(d, dist));
      L.curDir = d;
    }
    ship.pos = pos;
    ship.vel = L.curDir || L.dir;
    ship.dispSpeed = C;
    const look = vadd(pos, ship.vel);
    ship.lookAt(look);
    const marks = [
      [0.387 * AU, '3 分 13 秒：經過水星軌道'], [0.723 * AU, '6 分 01 秒：經過金星軌道'], [1.0 * AU, '8 分 19 秒：抵達地球！你現在看到的陽光，就是 8 分鐘前離開太陽的光'],
      [1.524 * AU, '12 分 40 秒：經過火星軌道'], [5.2 * AU, '43 分鐘：經過木星軌道'], [9.54 * AU, '1 小時 19 分：經過土星軌道'],
      [19.2 * AU, '2 小時 40 分：經過天王星軌道'], [30.07 * AU, '4 小時 10 分：經過海王星軌道'], [39.5 * AU, '5 小時 28 分：冥王星的平均距離'],
      [121 * AU, '16.8 小時：穿過日球層頂，進入星際空間'], [172 * AU, '約 24 小時：追上航海家 1 號。它飛了 49 年，光只要一天'],
      [2000 * AU, '11.5 天：進入歐特雲內緣'], [0.5 * LY, '半年：太陽已經是一顆普通的亮星'], [1 * LY, '1 年：離太陽 1 光年'],
      [2 * LY, '2 年：還在半路上'], [3 * LY, '3 年：比鄰星越來越亮'],
    ];
    while (L.marks < marks.length && dist >= marks[L.marks][0]) { app.ui.toast(marks[L.marks][1], 6); app.audio.blip(990, 0.15, 0.04); L.marks++; }
    app.ui.narrateExtra(`光行時間 ${fmtDuration(L.t)}　·　距離 ${fmtDist(dist)}　·　時間倍率 × ${rate.toLocaleString('zh-TW')}`);
    const prox = app.world.byId.proximastar;
    if (vlen(vsub(prox.pos, sun.pos)) <= dist + prox.R * 60) {
      app.ui.toast('4 年 3 個月：抵達比鄰星。這是光的速度，也是宇宙的極限速度', 8);
      this.light = null;
      app.freezeTime = false;
      ship.mode = 'manual';
      ship.setRef(prox);
      ship.speed = 0; ship.throttle = 0;
      app.selectTarget(prox);
      ship.pos = vadd(prox.pos, vscale(vnorm(vsub(ship.pos, prox.pos)), prox.R * 60));
      ship.setRef(prox);
      ship.lookAt(prox.pos);
      ship.beginOrbitView(prox);
      this.arrived = true;
      this.hold = -6;
      app.ui.narrateExtra('');
      const st = this.tour.steps[this.i];
      st.hold = 8;
    }
  }

  // ---- 尺度的階梯 ----
  startScale() {
    const app = this.app;
    const w = app.world;
    const iss = w.byId.iss, earth = w.byId.earth, sun = w.sun;
    app.freezeTime = true;
    const up = v3(0, 1, 0);
    const antiSun = vnorm(vsub(earth.pos, sun.pos));
    const dir = vnorm(vadd(vscale(up, 0.85), vscale(antiSun, 0.5)));
    this.scale = { k: 0, t: 0, phase: 'hold', dir, from: SCALE_STEPS[0][0], to: SCALE_STEPS[0][0] };
    app.ship.mode = 'script';
    app.ship.setRef(null);
    app.selectTarget(iss);
    this.showScale(0);
  }

  showScale(k) {
    const [p, a, b] = SCALE_STEPS[k];
    this.app.ui.narrate({ label: `尺度的階梯 · ${k + 1}/${SCALE_STEPS.length}`, title: `10^${p + 3} 公尺 ≈ ${a}`, text: b });
  }

  updateScale(dt) {
    const S = this.scale;
    const app = this.app;
    const w = app.world;
    const iss = w.byId.iss, earth = w.byId.earth, sun = w.sun;
    S.t += dt;
    let p;
    if (S.phase === 'move') {
      const s = Math.min(1, S.t / 2.2);
      const e = s * s * (3 - 2 * s);
      p = S.from + (S.to - S.from) * e;
      if (s >= 1) { S.phase = 'hold'; S.t = 0; }
    } else {
      p = S.to;
      if (S.t > 4.2) {
        S.k++;
        if (S.k >= SCALE_STEPS.length) { this.scale = null; app.freezeTime = false; app.ship.mode = 'manual'; app.ship.setRef(app.ship.findRef()); app.ship.speed = 0; app.ship.throttle = 0; this.i = this.tour.steps.length; this.finish(); return; }
        S.from = S.to; S.to = SCALE_STEPS[S.k][0]; S.phase = 'move'; S.t = 0;
        this.showScale(S.k);
      }
    }
    const d = Math.pow(10, p); // 公里
    const ship = app.ship;
    ship.pos = vadd(iss.pos, vscale(S.dir, d));
    ship.dispSpeed = 0;
    // 看的目標：近處看太空站，中間看地球，遠處看太陽
    const look = p < 2.5 ? iss.pos : p < 7.5 ? earth.pos : sun.pos;
    ship.lookAt(look, v3(0, 0, -1));
  }
}
