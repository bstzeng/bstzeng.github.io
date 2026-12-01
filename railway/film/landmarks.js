// 紙上縱貫線：11 縣市地標、鄉間細節與會動的生活小物
// 每個縣市占軌道上 SEG 單位（火車朝 +x，北→南）；地標多在軌道後方（z < 0），前景（z > 0）放稻田與小物
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeKit, plain, wall, tiles, foliage, text, rect, ngon, shade, rgba } from './kit-pieces.js';

export const SEG = 54;
export const COUNTIES = [
  { name: '臺北市', en: 'TAIPEI', marks: ['圓山大飯店', '台北101', '中正紀念堂'] },
  { name: '新北市', en: 'NEW TAIPEI', marks: ['九份山城', '平溪天燈', '淡水紅毛城'] },
  { name: '桃園市', en: 'TAOYUAN', marks: ['桃園國際機場'] },
  { name: '新竹縣', en: 'HSINCHU', marks: ['新豐風車', '新埔柿餅'] },
  { name: '苗栗縣', en: 'MIAOLI', marks: ['龍騰斷橋', '桐花', '大湖草莓'] },
  { name: '臺中市', en: 'TAICHUNG', marks: ['臺中車站', '彩虹眷村'] },
  { name: '彰化縣', en: 'CHANGHUA', marks: ['八卦山大佛', '扇形車庫'] },
  { name: '雲林縣', en: 'YUNLIN', marks: ['西螺大橋', '北港朝天宮', '劍湖山摩天輪'] },
  { name: '嘉義縣', en: 'CHIAYI', marks: ['阿里山森林鐵路', '神木', '茶園'] },
  { name: '臺南市', en: 'TAINAN', marks: ['赤崁樓', '安平古堡', '鳳凰木'] },
  { name: '高雄市', en: 'KAOHSIUNG', marks: ['龍虎塔', '85大樓', '高雄港'] },
];
const D = P2.draw2;

export function buildWorld(H) {
  const K = makeKit(H.paper);
  const rnd = P2.rng(2026);
  const between = (a, b) => a + rnd() * (b - a);
  const rise = [];          // { h, x, z }：火車接近時摺立
  const life = [];          // (t, head) => void
  const X0 = (i) => i * SEG;
  const node = (n, x, z, height, o = {}) => { const h = H.popup(null, null, { node: n, x, z, height, yaw: 0, ...o }); H.glowing(n); rise.push({ h, x, z }); return h; };
  const flat = (pts, paint, x, z, o = {}) => { const h = H.popup(pts, paint, { x, z, yaw: o.yaw ?? 0, ...o }); rise.push({ h, x, z }); return h; };
  const cross = (pts, paint, x, z, o = {}) => { const h = H.popup(pts, paint, { x, z, cross: true, ...o }); rise.push({ h, x, z }); return h; };
  const draw = (fn, w, h, name) => P2.fromDrawing(fn, { w, h, name });

  // ================= 共用鄉間零件 =================
  const treeOutline = (w, h) => draw((g) => { D.rect(g, -w * 0.06, 0, w * 0.12, h * 0.5); D.ell(g, 0, h * 0.62, w * 0.5, h * 0.36); D.ell(g, -w * 0.22, h * 0.52, w * 0.3, h * 0.22); D.ell(g, w * 0.22, h * 0.55, w * 0.3, h * 0.22); }, w * 1.05, h * 1.0, 'tree');
  const treePaint = (c, fl) => (P) => { const { box: b } = P; foliage(c, { flowers: fl })(P); P.layer((g) => g.fillRect(-b.w * 0.06, b.y0, b.w * 0.12, b.h * 0.28), '#7a5232', { depth: 0.6 }); };
  const tree = (x, z, h = between(4.5, 6.5), c = '#6f9a4c', fl = null) => cross(treeOutline(h * 0.8, h), treePaint(c, fl), x, z);
  // 檳榔樹：細長樹幹、小樹冠
  const betel = (x, z, h = between(6, 8)) => cross(draw((g) => { D.rect(g, -0.12, 0, 0.24, h * 0.8); for (let i = 0; i < 7; i++) { const a = -0.3 + i / 6 * (Math.PI + 0.6); g.save(); g.translate(0, h * 0.82); g.rotate(a - Math.PI / 2); D.ell(g, 0, h * 0.11, 0.22, h * 0.13); g.restore(); } }, h * 0.75, h * 1.25, 'betel'), (P) => { const { box: b } = P; P.fill('#5f8f3e'); P.layer((g) => g.fillRect(-0.12, b.y0, 0.24, b.h * 0.8), '#9c8a66', { depth: 0.5 }); P.marks('hatch', { color: '#3f6a2a', alpha: 0.5, size: 0.05 }); }, x, z);
  // 稻作列：低矮的綠色秧苗卡
  const riceRow = (x, z, w = between(5, 8), c = '#9cba5c') => flat(P2.roughen(P2.shape.mound(rnd, { w, h: 0.9, lobes: Math.round(w * 2.2), depth: 0.45 }), rnd), (P) => { P.gradient(shade(c, 0.12), shade(c, -0.2), 0.3); P.marks('hatch', { color: shade(c, -0.35), alpha: 0.45, size: 0.04, angle: 0.2 }); }, x, z, { res: 0.6 });
  // 白鷺鷥（站立）
  const egretPts = draw((g) => { D.ell(g, 0, 1.0, 0.55, 0.3, -0.2); D.rect(g, 0.25, 1.05, 0.12, 0.7); D.ell(g, 0.36, 1.75, 0.16, 0.11); D.poly(g, [[0.45, 1.78], [0.85, 1.72], [0.45, 1.7]]); D.rect(g, -0.08, 0, 0.06, 0.8); D.rect(g, 0.06, 0, 0.06, 0.8); }, 2.0, 2.0, 'egret');
  const egretPaint = (P) => { P.fill('#fbf6ea'); P.layer((g) => { g.beginPath(); g.ellipse(-0.1, 0.95, 0.4, 0.18, -0.2, 0, 7); g.fill(); }, '#ece4d2', { depth: 0.5 }); P.layer((g) => { g.beginPath(); g.moveTo(0.45, 1.78); g.lineTo(0.85, 1.72); g.lineTo(0.45, 1.7); g.fill(); }, '#e3b23c', { depth: 0.4 }); P.layer((g) => { g.fillRect(-0.08, 0, 0.06, 0.8); g.fillRect(0.06, 0, 0.06, 0.8); }, '#3a3430', { depth: 0.3 }); };
  const egret = (x, z, s = 1) => flat(egretPts, egretPaint, x, z, { scale: s, yaw: rnd() < 0.5 ? 0.3 : Math.PI - 0.3 });
  // 農夫（斗笠）
  const farmerPts = draw((g) => { D.poly(g, [[-0.9, 2.15], [0.9, 2.15], [0, 2.6]]); D.ell(g, 0, 1.95, 0.25, 0.25); D.rect(g, -0.35, 0.75, 0.7, 1.1, 0.1); D.rect(g, -0.32, 0, 0.26, 0.85); D.rect(g, 0.06, 0, 0.26, 0.85); D.rect(g, 0.3, 1.0, 0.7, 0.16); }, 2.1, 2.7, 'farmer');
  const farmerPaint = (shirt) => (P) => { P.fill('#3a5a7a'); P.layer((g) => { g.beginPath(); g.moveTo(-0.9, 2.15); g.lineTo(0.9, 2.15); g.lineTo(0, 2.6); g.fill(); }, '#e2c27a', { depth: 0.6 }); P.layer((g) => { g.beginPath(); g.arc(0, 1.95, 0.24, 0, 7); g.fill(); }, '#e0b48c', { depth: 0.5 }); P.layer((g) => { g.fillRect(-0.35, 0.8, 0.7, 1.05); g.fillRect(0.3, 1.0, 0.7, 0.16); }, shirt, { depth: 0.5 }); };
  const farmer = (x, z, shirt = '#d9a64a') => flat(farmerPts, farmerPaint(shirt), x, z, { scale: 1.1, sway: 0.4 });
  // 三合院：正身＋兩側護龍，紅瓦人字屋頂
  const sanheyuan = (x, z, s = 1) => {
    const brick = wall('#c96a48', { win: '#5a3a2a', rows: 1, cols: 3, brick: true });
    const roof = tiles('#b5503a');
    const main = K.group(K.box(9, 3, 2.6, { wall: brick }), K.at(K.gable(9, 3, 1.6, roof), 0, 2.6, 0));
    const wing = (sx) => K.at(K.group(K.box(3, 6, 2.2, { wall: brick }), K.at(K.gable(6, 3, 1.4, roof), 0, 2.2, 0)), sx * 3.2, 0, 4.2);
    const L = wing(-1), Rw = wing(1);
    L.children[1].rotation.y = Math.PI / 2; Rw.children[1].rotation.y = Math.PI / 2;
    const g = K.group(main, L, Rw); g.scale.setScalar(s);
    return node(g, x, z, 4.5 * s);
  };
  const stationSign = (name, en, x, z) => {
    const w = 5.6, h = 2.2, post = 1.6;
    const pts = [[-w / 2 + 0.5, 0], [-w / 2 + 0.78, 0], [-w / 2 + 0.78, post], [w / 2 - 0.78, post], [w / 2 - 0.78, 0], [w / 2 - 0.5, 0], [w / 2 - 0.5, post], [w / 2, post], [w / 2, post + h], [-w / 2, post + h], [-w / 2, post], [-w / 2 + 0.5, post]];
    return flat(pts, (P) => { P.fill('#5c524a'); P.layer((g) => g.fillRect(-w / 2 + 0.12, post + 0.12, w - 0.24, h - 0.24), '#f7f1e2', { depth: 0.6 }); P.layer((g) => g.fillRect(-w / 2 + 0.12, post + 0.12, w - 0.24, 0.36), '#2f6aa6', { depth: 0.4 }); text(P, name.replace(/[市縣]$/, ''), 0, post + h * 0.62, 1.0, '#2c2420'); text(P, en, 0, post + 0.31, 0.26, '#f4ecd8', 700); }, x, z);
  };
  // 一段鄉間：稻作列、白鷺鷥、檳榔樹、農夫、三合院（前景與遠景都放，讓畫面滿）
  const countryside = (x0, x1, { houses = 1, palms = 3, egrets = 3, farmers = 1, rows = 6, fore = true, foreOnly = false } = {}) => {
    const back = (a, b) => (foreOnly ? between(5.5, 10) : between(a, b));
    for (let i = 0; i < rows; i++) riceRow(between(x0, x1), fore && i % 2 ? between(5.5, 11) : back(-7, -5));
    for (let i = 0; i < egrets; i++) egret(between(x0, x1), i % 2 ? between(5, 9) : back(-8, -5.5), between(0.9, 1.15));
    for (let i = 0; i < palms; i++) betel(between(x0, x1), i % 2 ? between(9, 13) : (foreOnly ? between(11, 14) : between(-14, -9)));
    for (let i = 0; i < farmers; i++) farmer(between(x0, x1), between(6, 9), ['#d9a64a', '#c4523a', '#4f7fa8'][i % 3]);
    for (let i = 0; i < houses; i++) sanheyuan(between(x0 + 4, x1 - 4), i % 2 || foreOnly ? between(10, 14) : between(-18, -13), between(0.8, 1));
  };
  // 城市街廓（小樓房）
  const block = (x, z, n = 4, palette = ['#e8dcc4', '#d9c3a0', '#c9d3d6', '#e4c9b8']) => {
    const g = new THREE.Group();
    for (let i = 0; i < n; i++) {
      const w = between(2.6, 3.6), d = between(2.4, 3.2), h = between(3, 7), c = palette[i % palette.length];
      const b = K.box(w, d, h, { wall: wall(c, { win: '#f3d998', rows: Math.max(2, Math.round(h / 1.6)), cols: 2, glow: true }), roof: plain(shade(c, -0.25)) });
      b.position.set((i - (n - 1) / 2) * 3.8, 0, between(-1, 1)); g.add(b);
    }
    return node(g, x, z, 6);
  };

  // =============================== 01 臺北市 ===============================
  {
    const x = X0(0);
    stationSign('臺北市', 'TAIPEI', x + 6, -4.4);
    // 圓山大飯店：紅柱、黃琉璃瓦宮殿式大屋頂
    {
      const red = wall('#c8402e', { win: '#f2d38a', rows: 4, cols: 9, glow: true, band: '#e8c25a' });
      const gold = tiles('#e5b23a');
      const body = K.box(13, 3.6, 5.6, { wall: red, roof: plain('#a83526') });
      const roof1 = K.at(K.gable(13, 3.6, 1.6, gold, 0.8), 0, 5.6, 0);
      const top = K.at(K.box(6, 2.4, 1.4, { wall: red }), 0, 6.9, 0);
      const roof2 = K.at(K.gable(6, 2.4, 1.3, gold, 0.6), 0, 8.3, 0);
      const wingL = K.at(K.box(3, 3, 3.6, { wall: red, roof: plain('#a83526') }), -8, 0, 0.6), wingR = K.at(K.box(3, 3, 3.6, { wall: red, roof: plain('#a83526') }), 8, 0, 0.6);
      const wr1 = K.at(K.gable(3, 3, 1.1, gold, 0.5), -8, 3.6, 0.6), wr2 = K.at(K.gable(3, 3, 1.1, gold, 0.5), 8, 3.6, 0.6);
      node(K.group(body, roof1, top, roof2, wingL, wingR, wr1, wr2), x + 12, -12.5, 10);
    }
    // 台北101：八節竹節式塔身＋尖塔
    {
      const glass = wall('#5f9a92', { win: '#bfe3d8', rows: 3, cols: 3, glow: true, band: '#d9e8e0' });
      const g = new THREE.Group();
      g.add(K.at(K.box(4.2, 4.2, 3.2, { wall: wall('#6aa59c', { win: '#cfe9df', rows: 2, cols: 4, glow: true }) }), 0, 0, 0));
      g.add(K.at(K.box(3.2, 3.2, 2.2, { wall: glass }), 0, 3.2, 0));
      for (let i = 0; i < 8; i++) { const s = K.prism([[-1.25, 1.25], [1.25, 1.25], [1.25, -1.25], [-1.25, -1.25]], { h: 2.1, roof: 'flat', paints: { wall: glass, roof: plain('#7fb5aa') } }); s.scale.set(1 + 0.0, 1, 1); s.position.y = 5.4 + i * 2.1; g.add(s); const rim = K.box(3.0, 3.0, 0.18, { wall: plain('#e8f0ea') }); rim.position.y = 5.4 + i * 2.1 + 1.95; g.add(rim); }
      g.add(K.at(K.box(1.8, 1.8, 1.6, { wall: glass }), 0, 22.2, 0));
      g.add(K.at(K.cyl(0.18, 3.2, { n: 8, wall: plain('#d9dcd6') }), 0, 23.8, 0));
      node(g, x + 29, -16, 26);
    }
    // 中正紀念堂：白色階梯基座、藍色八角屋頂
    {
      const white = wall('#f4efe4', { win: null }), blue = tiles('#2f5fa8');
      const g = K.group(K.box(10, 8, 1.2, { wall: plain('#e9e2d2') }), K.at(K.box(8, 6.4, 1.2, { wall: plain('#efe9db') }), 0, 1.2, 0), K.at(K.box(6.4, 5.2, 4.2, { wall: wall('#f6f2e8', { door: true }) }), 0, 2.4, 0));
      g.add(K.at(K.cyl(4.0, 0.6, { n: 8, wall: plain('#2f5fa8') }), 0, 6.6, 0), K.at(K.cyl(3.2, 1.4, { n: 8, wall: blue, roofType: 'pyramid', roofH: 2.6, roof: blue }), 0, 7.2, 0), K.at(K.cyl(0.35, 0.8, { n: 8, wall: plain('#e8c25a') }), 0, 11.1, 0));
      node(g, x + 45, -11, 12);
    }
    block(x + 22, 10, 4); block(x + 40, 11, 3);
    tree(x + 4, 8); tree(x + 19, -7.5, 5, '#6f9a4c'); tree(x + 35, -7, 5.5); tree(x + 50, 8.5); tree(x + 26, -26, 7);
  }

  // =============================== 02 新北市 ===============================
  {
    const x = X0(1);
    stationSign('新北市', 'NEW TAIPEI', x + 3, -4.4);
    // 九份山城：層疊山丘上的小屋與紅燈籠
    {
      const hill = (w, h, c, k) => P2.roughen(P2.shape.hill(P2.rng(5 + k), { w, h, bumps: 3 }), rnd);
      const hp = (c) => (P) => { P.gradient(shade(c, 0.1), shade(c, -0.15), 0.2); P.marks('hatch', { color: shade(c, -0.3), alpha: 0.35, size: 0.05 }); };
      flat(hill(26, 12, '#5f7f4a', 1), hp('#5f7f4a'), x + 12, -22);
      flat(hill(22, 8.5, '#73915a', 2), hp('#73915a'), x + 11, -19.5);
      const g = new THREE.Group();
      for (let i = 0; i < 9; i++) {
        const row = Math.floor(i / 3), col = i % 3;
        const hs = K.group(K.box(2.4, 1.8, 1.8, { wall: wall(['#e9dcc0', '#d8c7a8', '#c9b48e'][i % 3], { win: '#ffd27a', rows: 1, cols: 2, glow: true }) }), K.at(K.gable(2.4, 1.8, 0.8, tiles('#4f4a48'), 0.2), 0, 1.8, 0));
        hs.position.set((col - 1) * 3.2 + row * 0.8, row * 2.4, -row * 1.4); g.add(hs);
      }
      // 紅燈籠串
      for (let i = 0; i < 8; i++) { const l = K.card(ngon(10, 0.35, 0, 0.35), (P) => { P.fill('#d23a2a'); P.layer((gg) => { gg.fillRect(-0.36, 0.3, 0.72, 0.1); }, '#f0c050', { depth: 0.4 }); P.glow((gg) => { gg.beginPath(); gg.arc(0, 0.35, 0.3, 0, 7); gg.fill(); }); }, { folds: [], glow: 1.4 }); l.position.set(-4 + i * 1.3, 2.2 + (i % 2) * 2.4, 1.6 - (i % 2) * 1.4); g.add(l); }
      node(g, x + 12, -12, 8);
    }
    // 平溪天燈：一盞盞往上飄的天燈
    {
      const lanterns = [];
      const lp = (P) => { P.gradient('#fff0c8', '#f2b85a', 0.0); P.layer((g) => { g.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h * 0.14); }, '#e07a3a', { depth: 0.4 }); text(P, '平安', 0, P.box.y0 + P.box.h * 0.55, 0.42, '#b8402a'); P.glow((g) => { g.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h); }); };
      for (let i = 0; i < 9; i++) {
        const l = K.card([[-0.55, 0], [0.55, 0], [0.75, 1.5], [-0.75, 1.5]], lp, { folds: [], glow: 1.2, back: 'mirror' });
        l.visible = false; H.scene.add(l); lanterns.push({ l, x: x + 25 + (i % 5) * 1.8 + rnd() * 1.5, z: -8 - Math.floor(i / 5) * 3 - rnd() * 2, delay: i * 0.55, sp: 1.3 + rnd() * 0.6 });
      }
      life.push((t, head) => { const t0 = H.__entry?.[1] ?? 1e9; for (const L of lanterns) { const a = t - t0 - L.delay; if (a < 0) { L.l.visible = false; continue; } L.l.visible = true; L.l.position.set(L.x + Math.sin(a * 0.8 + L.delay) * 0.5, 0.4 + a * L.sp, L.z); L.l.rotation.y = Math.sin(a * 0.6 + L.delay) * 0.4; } });
      // 平溪老街：幾間木造小屋
      block(x + 28, -12, 3, ['#b98b5a', '#a77a4c', '#c79a68']);
    }
    // 淡水紅毛城：紅磚城堡＋城垛＋河
    {
      const red = wall('#b5442f', { win: '#f4e3c0', rows: 2, cols: 3, brick: true, arch: true });
      const g = K.group(K.box(7, 5.5, 4.6, { wall: red, roof: plain('#8e3424') }));
      for (let i = 0; i < 6; i++) { g.add(K.at(K.box(0.7, 0.5, 0.7, { wall: plain('#b5442f') }), -3.1 + i * 1.24, 4.6, 2.6)); }
      g.add(K.at(K.box(2.6, 2.6, 2.0, { wall: red, roof: plain('#8e3424') }), 2.0, 4.6, -1));
      g.add(K.at(K.cyl(0.06, 3, { n: 6, wall: plain('#ddd') }), -2.8, 4.6, -1.8));
      const flag = K.card(rect(1.3, 0.8, 0.65, 0), (P) => { P.fill('#2f5fa8'); P.layer((gg) => gg.fillRect(0, 0, 1.3, 0.27), '#f4efe2', { depth: 0.3 }); }, { folds: [] }); flag.position.set(-2.8, 6.8, -1.8); g.add(flag);
      node(g, x + 45, -14, 8);
    }
    tree(x + 6, 8.5); tree(x + 38, 9); tree(x + 51, -8); betel(x + 20, 11); riceRow(x + 15, 7); riceRow(x + 44, 6.5);
  }

  // =============================== 03 桃園市（機場） ===============================
  let plane;
  {
    const x = X0(2);
    stationSign('桃園市', 'TAOYUAN', x + 3, -4.4);
    // 航廈：長型低矮建築、玻璃帷幕、弧形屋頂
    {
      const glass = wall('#8fb6c8', { win: '#e7f2f2', rows: 2, cols: 10, glow: true, band: '#e6e2d8' });
      const g = K.group(K.box(16, 5, 3.4, { wall: glass, roof: plain('#d9dbd6') }));
      g.add(K.at(K.hprism([[-2.8, 0], [2.8, 0], [2.4, 0.7], [1.2, 1.1], [-1.2, 1.1], [-2.4, 0.7]], 16.6, { wall: plain('#e6e7e2'), roof: plain('#cfd1cc') }), 0, 3.4, 0));
      // 塔台
      const tw = K.group(K.cyl(0.8, 9, { n: 10, wall: plain('#ecebe4') }), K.at(K.cyl(1.6, 1.6, { n: 10, wall: wall('#7fa8bc', { win: '#d8eef2', rows: 1, cols: 6, glow: true }), roof: plain('#c8c8c0') }), 0, 9, 0));
      tw.position.set(10.5, 0, -1); g.add(tw);
      node(g, x + 30, -20, 11);
    }
    // 飛機：紙摺機身＋機翼，沿跑道滑行後起飛
    {
      const body = new THREE.Group();
      const fus = K.hprism(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2; return [Math.cos(a) * 0.55, 0.6 + Math.sin(a) * 0.6]; }).reverse().map(([a, b]) => [a, b]), 9, { wall: (P) => { P.fill('#f4f2ec'); P.layer((g) => g.fillRect(P.box.x0 - 1, P.box.y0 + P.box.h * 0.45, P.box.w + 2, P.box.h * 0.12), '#2f6aa6', { depth: 0.4 }); }, roof: plain('#e6e3da') });
      fus.position.y = 0; body.add(fus);
      const wingP = (P) => { P.gradient('#f2f0ea', '#d8d6cf', 0.3); P.layer((g) => g.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h * 0.2), '#c4402e', { depth: 0.3 }); };
      for (const s of [-1, 1]) { const w = K.card([[0, 0], [2.2, 0], [0.4, 5.2], [-0.6, 5.2]], wingP, { folds: [] }); w.rotation.x = -Math.PI / 2 * s; w.position.set(0, 0.55, 0); if (s < 0) w.rotation.y = Math.PI; body.add(w); }
      const fin = K.card([[0, 0], [1.5, 0], [0.2, 2.2], [-0.4, 2.2]], (P) => { P.fill('#2f6aa6'); P.layer((g) => g.fillRect(P.box.x0, P.box.y0 + 0.9, P.box.w, 0.4), '#c4402e', { depth: 0.3 }); }, { folds: [] }); fin.position.set(-4.2, 1.1, 0); body.add(fin);
      for (const s of [-1, 1]) { const tp = K.card([[0, 0], [1.1, 0], [0.1, 1.8], [-0.4, 1.8]], wingP, { folds: [] }); tp.rotation.x = -Math.PI / 2 * s; tp.position.set(-4.1, 0.7, 0); if (s < 0) tp.rotation.y = Math.PI; body.add(tp); }
      for (const s of [-1, 1]) { const en = K.cyl(0.35, 1.2, { n: 8, wall: plain('#9ea3a8') }); en.rotation.z = Math.PI / 2; en.position.set(0.9, 0.25, s * 2.0); body.add(en); }
      body.visible = false; H.scene.add(body);
      plane = body;
      life.push((t) => {
        const t0 = (H.__entry?.[2] ?? 1e9) + 1.2, a = t - t0;
        if (a < 0 || a > 9) { body.visible = false; return; }
        body.visible = true;
        // 滑行加速 → 抬頭 → 爬升離開畫面（往前上方）
        const v0 = 6.5, acc = 2.4, dist = v0 * a + 0.5 * acc * a * a, lift = Math.max(0, a - 3.0);
        body.position.set(x + 4 + dist, 0.6 + lift * lift * 0.75 + lift * 0.6, -9.5 - lift * 0.4);
        body.rotation.z = Math.min(0.26, lift * 0.18);
      });
      H.__planeStart = () => (H.__entry?.[2] ?? 0) + 1.2;
    }
    countryside(x + 2, x + 52, { houses: 1, palms: 3, egrets: 3, farmers: 1, rows: 6, foreOnly: true });
  }

  // =============================== 04 新竹縣 ===============================
  {
    const x = X0(3);
    stationSign('新竹縣', 'HSINCHU', x + 3, -4.4);
    // 新豐風車：海邊一排白色風力發電機（葉片轉動）
    const blades = [];
    for (let i = 0; i < 4; i++) {
      const g = K.group(K.cyl(0.28, 9, { n: 8, wall: plain('#f2f1ec') }), K.at(K.box(1.1, 0.9, 0.9, { wall: plain('#e6e5df') }), 0, 9, 0));
      const hub = new THREE.Group(); hub.position.set(0, 9.4, 0.7);
      const bladeCard = K.card([[-0.22, 0], [0.22, 0], [0.1, 4.6], [-0.07, 4.6]], (P) => { P.gradient('#ffffff', '#dcdbd4', 0.4); P.layer((gg) => gg.fillRect(-0.3, 3.8, 0.6, 0.8), '#c4402e', { depth: 0.3 }); }, { folds: [] });
      for (let k = 0; k < 3; k++) { const b = bladeCard.clone(); b.rotation.z = k * Math.PI * 2 / 3; hub.add(b); }
      g.add(hub); blades.push({ hub, ph: i * 0.7 });
      node(g, x + 8 + i * 6.5, -17 + (i % 2) * 1.5, 14);
    }
    life.push((t) => { for (const b of blades) b.hub.rotation.z = -t * 1.6 - b.ph; });
    // 新埔柿餅：竹篩上曬著一片片橘色柿餅
    for (let i = 0; i < 4; i++) {
      const g = new THREE.Group();
      const legs = K.card(rect(4.2, 0.9), (P) => { P.fill('#8a6a42'); P.layer((gg) => { gg.fillRect(-2.0, 0, 0.2, 0.9); gg.fillRect(1.8, 0, 0.2, 0.9); }, '#6a4e30', { depth: 0.4 }); });
      const tray = K.card(rect(4.6, 2.6, 0, 0), (P) => { P.fill('#c9a56a'); P.marks('hatch', { color: '#9a7a48', alpha: 0.5, size: 0.04 }); P.layer((gg) => { for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { gg.beginPath(); gg.arc(-1.9 + k * 0.76, 0.45 + r * 0.82, 0.3, 0, 7); gg.fill(); } }, '#e9822e', { depth: 0.6 }); P.layer((gg) => { for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { gg.beginPath(); gg.arc(-1.95 + k * 0.76, 0.5 + r * 0.82, 0.1, 0, 7); gg.fill(); } }, '#f6b25a', { depth: 0.3, shadow: 0 }); }, { folds: [] });
      tray.rotation.x = -Math.PI / 2; tray.position.set(0, 0.95, 1.3);
      g.add(legs, tray);
      node(g, x + 30 + i * 5.2, -9 - (i % 2) * 2.5, 2);
    }
    farmer(x + 44, -6.5, '#c4523a');
    countryside(x + 2, x + 52, { houses: 1, palms: 2, egrets: 2, farmers: 0, rows: 5 });
  }

  // =============================== 05 苗栗縣 ===============================
  {
    const x = X0(4);
    stationSign('苗栗縣', 'MIAOLI', x + 3, -4.4);
    // 龍騰斷橋：紅磚拱橋殘跡（三座橋墩、拱）
    {
      const brick = (P) => { P.gradient('#c46a4a', '#9e4a32', 0.2); P.marks('brick', { color: '#6e2e1e', alpha: 0.55, size: 0.05 }); P.marks('dot', { color: '#5f8a4a', alpha: 0.5, size: 0.05, density: 0.3 }); };
      const pts = draw((g) => { for (const px of [-5, 0, 5]) D.rect(g, px - 1.1, 0, 2.2, 6.5); D.poly(g, [[-6.1, 6.5], [6.1, 6.5], [6.1, 7.6], [-6.1, 7.6]]); g.globalCompositeOperation = 'destination-out'; D.ell(g, -2.5, 5.4, 1.45, 1.7); D.ell(g, 2.5, 5.4, 1.45, 1.7); g.globalCompositeOperation = 'source-over'; D.rect(g, 4.2, 7.4, 1.6, 0.6); }, 12.6, 8.2, 'bridge');
      const card = K.card(pts, brick, { thickness: 0.6 });
      const bk = K.card(pts, brick, { thickness: 0.6 }); bk.position.z = -1.6;
      const top = K.box(11.6, 1.6, 0.3, { wall: brick }); top.position.set(0, 7.3, -0.8);
      node(K.group(card, bk, top), x + 12, -16, 8);
      const hp = (c) => (P) => { P.gradient(shade(c, 0.1), shade(c, -0.15), 0.2); P.marks('hatch', { color: shade(c, -0.3), alpha: 0.35, size: 0.05 }); };
      flat(P2.roughen(P2.shape.hill(P2.rng(31), { w: 30, h: 9, bumps: 3 }), rnd), hp('#7a955c'), x + 13, -23);
    }
    // 桐花：開滿白花的油桐樹，花瓣飄落
    for (let i = 0; i < 5; i++) tree(x + 24 + i * 3.4, -9 - (i % 2) * 3, between(5.5, 7), '#5f8a48', '#fbf6ea');
    {
      const petals = [];
      for (let i = 0; i < 18; i++) { const p = K.card(ngon(5, 0.18, 0, 0.18), (P) => P.fill('#fffaf0'), { folds: [], thickness: 0.02 }); p.visible = false; H.scene.add(p); petals.push({ p, x0: x + 24 + rnd() * 14, z0: -8 - rnd() * 5, ph: rnd() * 6, sp: 0.6 + rnd() * 0.5 }); }
      life.push((t) => { const t0 = H.__entry?.[4] ?? 1e9; for (const q of petals) { const a = t - t0 - q.ph * 0.3; if (a < 0) { q.p.visible = false; continue; } const k = (a * q.sp) % 5; q.p.visible = true; q.p.position.set(q.x0 + k * 0.9 + Math.sin(a * 2 + q.ph) * 0.4, 6.5 - k * 1.3, q.z0 + k * 0.6); q.p.rotation.set(a * 2 + q.ph, a * 1.3, 0); } });
    }
    // 大湖草莓：草莓田＋大草莓
    for (let r = 0; r < 4; r++) flat(P2.roughen(P2.shape.mound(rnd, { w: 9, h: 0.9, lobes: 16, depth: 0.4 }), rnd), (P) => { P.gradient('#6f9a48', '#4f7a34', 0.3); P.layer((g) => { for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(P.box.x0 + 0.4 + k * 0.62, 0.32 + (k % 2) * 0.2, 0.17, 0, 7); g.fill(); } }, '#d8283a', { depth: 0.5 }); }, x + 44, -6.5 - r * 1.6, { res: 0.8 });
    {
      const sp = draw((g) => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-2.6, 1.2, -2.4, 4.2, 0, 4.0); g.bezierCurveTo(2.4, 4.2, 2.6, 1.2, 0, 0); g.fill(); D.poly(g, [[-1.4, 3.6], [0, 5.1], [1.4, 3.6], [0.6, 4.4], [0, 3.8], [-0.6, 4.4]]); }, 5.4, 5.4, 'strawberry');
      flat(sp, (P) => { P.gradient('#e83a44', '#b81e2e', 0.3); P.layer((g) => { for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(-1.6 + (i % 6) * 0.64 + (Math.floor(i / 6) % 2) * 0.3, 0.6 + Math.floor(i / 6) * 0.7, 0.07, 0.12, 0, 0, 7); g.fill(); } }, '#f6d860', { depth: 0.3 }); P.layer((g) => { g.beginPath(); g.moveTo(-1.4, 3.6); g.lineTo(0, 5.1); g.lineTo(1.4, 3.6); g.lineTo(0, 3.9); g.fill(); }, '#4f8a3a', { depth: 0.6 }); }, x + 50, -12);
    }
    countryside(x + 2, x + 52, { houses: 1, palms: 2, egrets: 2, farmers: 1, rows: 4 });
  }

  // =============================== 06 臺中市 ===============================
  {
    const x = X0(5);
    stationSign('臺中市', 'TAICHUNG', x + 3, -4.4);
    // 臺中車站：紅磚、白色飾帶、中央鐘塔
    {
      const red = wall('#c0573c', { win: '#f6e4c0', rows: 2, cols: 6, brick: true, band: '#f2ece0', arch: true, glow: true });
      const g = K.group(K.box(14, 4, 4.4, { wall: red, roof: plain('#7a3a2a') }), K.at(K.gable(14, 4, 1.4, tiles('#6a5a52'), 0.3), 0, 4.4, 0));
      const tower = K.group(K.box(3, 3, 7.5, { wall: wall('#c0573c', { brick: true, band: '#f2ece0' }) }), K.at(K.box(3.3, 3.3, 0.5, { wall: plain('#f2ece0') }), 0, 7.5, 0), K.at(K.box(2.4, 2.4, 1.6, { wall: plain('#5a6a6e'), roofType: 'pyramid', roofH: 2.2, roof: tiles('#4f5a5e') }), 0, 8.0, 0));
      const clock = K.card(ngon(16, 0.8, 0, 0.8), (P) => { P.fill('#f6f1e2'); P.layer((gg) => { gg.fillRect(-0.05, 0.8, 0.1, 0.6); gg.fillRect(-0.05, 0.75, 0.45, 0.1); }, '#2c2420', { depth: 0.3 }); }, { folds: [] });
      clock.position.set(0, 5.6, 1.56); tower.add(clock);
      tower.position.set(0, 0, 1.0); g.add(tower);
      node(g, x + 14, -13, 12);
    }
    // 彩虹眷村：塗滿彩繪的矮房
    {
      const art = (c1, c2) => (P) => { const { box: b, r } = P; P.fill(c1); P.layer((g) => { for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(b.x0 + r() * b.w, b.y0 + r() * b.h, 0.25 + r() * 0.35, 0, 7); g.fill(); } }, c2, { depth: 0.4 }); P.layer((g) => { for (let i = 0; i < 4; i++) { g.fillRect(b.x0 + i * b.w / 4, b.y0 + b.h * 0.7, b.w / 8, b.h * 0.25); } }, '#2f6aa6', { depth: 0.3 }); P.layer((g) => { g.beginPath(); g.arc(b.x0 + b.w * 0.5, b.y0 + b.h * 0.45, b.h * 0.22, 0, 7); g.fill(); }, '#ffd23a', { depth: 0.4 }); };
      const cols = [['#e8524a', '#ffd23a'], ['#46a86a', '#ff8ab0'], ['#f2a23a', '#3a8ad8'], ['#9a5ac8', '#ffe06a']];
      const g = new THREE.Group();
      for (let i = 0; i < 4; i++) { const [a, b] = cols[i]; const h = K.group(K.box(3.2, 2.6, 2.4, { wall: art(a, b), roof: plain('#4a4a48') })); h.position.set(i * 3.4 - 5.1, 0, (i % 2) * 0.8); g.add(h); }
      node(g, x + 36, -10, 3);
    }
    block(x + 26, 10.5, 4); block(x + 48, -17, 4); tree(x + 8, 9); tree(x + 30, -6.5, 4.5); tree(x + 46, 9); tree(x + 52, -8);
  }

  // =============================== 07 彰化縣 ===============================
  {
    const x = X0(6);
    stationSign('彰化縣', 'CHANGHUA', x + 3, -4.4);
    // 八卦山大佛：坐姿大佛（剪紙層疊）在山丘上
    {
      const bp = draw((g) => { D.rect(g, -4.2, 0, 8.4, 1.6, 0.3); D.ell(g, 0, 2.6, 4.0, 1.5); D.ell(g, 0, 5.2, 2.8, 3.2); D.ell(g, 0, 9.0, 1.45, 1.6); D.ell(g, 0, 10.4, 0.8, 0.6); D.ell(g, -1.45, 8.8, 0.3, 0.8); D.ell(g, 1.45, 8.8, 0.3, 0.8); }, 9, 11.2, 'buddha');
      flat(bp, (P) => { P.gradient('#4f5f5a', '#36433f', 0.2); P.layer((g) => { g.beginPath(); g.ellipse(0, 2.7, 3.6, 1.2, 0, 0, 7); g.fill(); }, '#46554f', { depth: 0.7 }); P.layer((g) => { g.beginPath(); g.ellipse(0, 3.0, 1.6, 0.6, 0, 0, 7); g.fill(); }, '#55665f', { depth: 0.6 }); P.layer((g) => { g.beginPath(); g.ellipse(0, 9.0, 1.2, 1.35, 0, 0, 7); g.fill(); }, '#5a6b64', { depth: 0.5 }); P.layer((g) => { g.fillRect(-0.5, 8.9, 0.4, 0.08); g.fillRect(0.1, 8.9, 0.4, 0.08); }, '#2c2c28', { depth: 0.2 }); P.layer((g) => g.fillRect(-4.2, 0, 8.4, 1.6), '#9a8a6e', { depth: 0.6 }); }, x + 14, -13);
      const hp = (c) => (P) => { P.gradient(shade(c, 0.1), shade(c, -0.15), 0.2); P.marks('hatch', { color: shade(c, -0.3), alpha: 0.35, size: 0.05 }); };
      flat(P2.roughen(P2.shape.hill(P2.rng(41), { w: 28, h: 7, bumps: 2 }), rnd), hp('#6f8a52'), x + 14, -18);
      tree(x + 6, -12, 6); tree(x + 22, -12.5, 5.5);
    }
    // 扇形車庫：放射狀的車庫＋轉車台
    {
      const g = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const a = (i - 2.5) * 0.24, bay = K.group(K.box(2.3, 5, 3.2, { wall: wall('#d9d2c2', { win: '#4a4a48', rows: 1, cols: 1 }), roof: plain('#6a6a66') }));
        bay.position.set(Math.sin(a) * 7, 0, -Math.cos(a) * 7 + 7); bay.rotation.y = -a; g.add(bay);
      }
      const tt = K.cyl(3.2, 0.25, { n: 20, wall: plain('#7a6a58'), roof: (P) => { P.fill('#8a7a66'); P.layer((gg) => gg.fillRect(-3.2, -0.3, 6.4, 0.6), '#4a3e34', { depth: 0.4 }); } });
      tt.position.set(0, 0, 4.6); g.add(tt);
      node(g, x + 38, -12.5, 4);
    }
    countryside(x + 2, x + 52, { houses: 1, palms: 3, egrets: 3, farmers: 1, rows: 6 });
  }

  // =============================== 08 雲林縣 ===============================
  {
    const x = X0(7);
    stationSign('雲林縣', 'YUNLIN', x + 3, -4.4);
    // 西螺大橋：紅色鋼構桁架橋（跨過後方的濁水溪）
    {
      const truss = rect(18.4, 3.5), th = [];
      for (let i = 0; i < 6; i++) {
        const xl = -9 + i * 3 + 0.2, xr = xl + 2.6, yb = 0.5, yt = 3.1, up = i % 2 === 1;
        if (up) { th.push([[xl + 0.15, yt - 0.15], [xl + 0.15, yb + 0.7], [xr - 0.75, yt - 0.15]], [[xr - 0.15, yb + 0.15], [xr - 0.15, yt - 0.7], [xl + 0.75, yb + 0.15]]); }
        else { th.push([[xl + 0.15, yb + 0.15], [xr - 0.75, yb + 0.15], [xl + 0.15, yt - 0.7]], [[xr - 0.15, yt - 0.15], [xl + 0.75, yt - 0.15], [xr - 0.15, yb + 0.7]]); }
      }
      const rp = (P) => { P.gradient('#d4483a', '#a8301f', 0.2); P.marks('dot', { color: '#f2c9a0', alpha: 0.4, size: 0.02, density: 0.4 }); };
      const a = K.card(truss, rp, { holes: th }), b = K.card(truss, rp, { holes: th }); b.position.z = -2.2;
      const deck = K.box(18, 2.4, 0.3, { wall: plain('#8a8580') }); deck.position.set(0, 0, -1.1);
      const piers = K.group(...[-9, -3, 3, 9].map((px) => K.at(K.box(0.8, 2.6, 1.6, { wall: plain('#c9c2b4') }), px, -1.6, -1.1)));
      const g = K.group(a, b, deck, piers); g.position.y = 1.6;
      node(g, x + 14, -13.5, 6);
    }
    // 北港朝天宮：紅牆、燕尾屋脊的廟宇
    {
      const red = wall('#c4352a', { win: '#e8b840', rows: 1, cols: 3, door: true });
      const roof = tiles('#d06a2a');
      const ridge = (w) => { const c = K.card(draw((g) => { D.rect(g, -w / 2, 0, w, 0.35); D.poly(g, [[-w / 2, 0], [-w / 2 - 0.9, 1.0], [-w / 2 - 0.5, 1.05], [-w / 2 + 0.3, 0.35]]); D.poly(g, [[w / 2, 0], [w / 2 + 0.9, 1.0], [w / 2 + 0.5, 1.05], [w / 2 - 0.3, 0.35]]); D.ell(g, 0, 0.5, 0.45, 0.45); }, w + 2.4, 1.3, 'ridge'), (P) => { P.gradient('#3fa07a', '#2a7a5a', 0.2); P.layer((g) => { g.beginPath(); g.arc(0, 0.5, 0.32, 0, 7); g.fill(); }, '#e8b840', { depth: 0.5 }); P.layer((g) => g.fillRect(-w / 2, 0.08, w, 0.12), '#e85a4a', { depth: 0.3 }); }); return c; };
      const hall = (w, d, h) => K.group(K.box(w, d, h, { wall: red, roof: plain('#8a2a20') }), K.at(K.gable(w, d, 1.5, roof, 0.7), 0, h, 0), K.at(ridge(w), 0, h + 1.4, 0));
      const g = K.group(K.at(hall(9, 4, 3.2), 0, 0, 1.5), K.at(hall(7, 4, 4.4), 0, 0, -3));
      node(g, x + 34, -12, 8);
    }
    // 劍湖山摩天輪（轉動）
    {
      const wheel = new THREE.Group();
      const ringPts = ngon(48, 6), sect = [];
      for (let i = 0; i < 12; i++) { const a0 = i * Math.PI / 6 + 0.06, a1 = (i + 1) * Math.PI / 6 - 0.06, pts = []; for (let k = 0; k <= 6; k++) { const a = a0 + (a1 - a0) * k / 6; pts.push([Math.cos(a) * 5.45, Math.sin(a) * 5.45]); } for (let k = 6; k >= 0; k--) { const a = a0 + 0.1 + (a1 - a0 - 0.2) * k / 6; pts.push([Math.cos(a) * 0.95, Math.sin(a) * 0.95]); } sect.push(pts); }
      const ring = K.card(ringPts, (P) => { P.fill('#f2efe6'); P.layer((g) => { g.beginPath(); g.arc(0, 0, 5.98, 0, 7); g.arc(0, 0, 5.5, 0, 7, true); g.fill(); }, '#e85a7a', { depth: 0.4 }); P.layer((g) => { g.beginPath(); g.arc(0, 0, 0.7, 0, 7); g.fill(); }, '#e8b840', { depth: 0.4 }); }, { folds: [], holes: sect });
      wheel.add(ring);
      const gond = [];
      for (let i = 0; i < 12; i++) { const c = K.card(rect(0.9, 0.9, 0, -0.9), (P) => P.fill(['#e85a4a', '#3a8ad8', '#f2c23a', '#46a86a'][i % 4]), { folds: [] }); const h = new THREE.Group(); h.add(c); gond.push(h); }
      const legs = K.card([[-4.2, 0], [-3.6, 0], [0, 7.0], [3.6, 0], [4.2, 0], [0.3, 7.7], [-0.3, 7.7]], plain('#d8d4ca'));
      const g = K.group(legs); wheel.position.set(0, 7.6, 0.25); g.add(wheel); gond.forEach((h) => g.add(h));
      node(g, x + 47, -15, 14);
      life.push((t) => { const a = t * 0.25; wheel.rotation.z = a; gond.forEach((h, i) => { const b = a + i * Math.PI / 6; h.position.set(Math.cos(b) * 5.7, 7.6 + Math.sin(b) * 5.7, 0.5); }); });
    }
    countryside(x + 2, x + 52, { houses: 1, palms: 3, egrets: 3, farmers: 1, rows: 5 });
  }

  // =============================== 09 嘉義縣 ===============================
  {
    const x = X0(8);
    stationSign('嘉義縣', 'CHIAYI', x + 3, -4.4);
    const hp = (c) => (P) => { P.gradient(shade(c, 0.1), shade(c, -0.15), 0.2); P.marks('hatch', { color: shade(c, -0.3), alpha: 0.35, size: 0.05 }); };
    // 阿里山：層疊山巒＋林鐵小火車
    flat(P2.roughen(P2.shape.hill(P2.rng(51), { w: 40, h: 14, bumps: 4 }), rnd), hp('#4f6f48'), x + 18, -27);
    flat(P2.roughen(P2.shape.hill(P2.rng(52), { w: 34, h: 9, bumps: 3 }), rnd), hp('#62834f'), x + 16, -23.5);
    {
      const mini = new THREE.Group();
      for (let i = 0; i < 3; i++) { const c = K.group(K.box(2.4, 1.3, 1.3, { wall: wall(i ? '#c8402e' : '#b8302a', { win: '#f6e6b0', rows: 1, cols: 2, glow: true }), roof: plain('#e8e2d2') })); c.position.x = -i * 2.7; mini.add(c); }
      mini.visible = false; H.scene.add(mini);
      life.push((t) => { const t0 = H.__entry?.[8] ?? 1e9, a = t - t0; if (a < 0) { mini.visible = false; return; } mini.visible = true; mini.position.set(x + 4 + a * 2.6, 0.3 + Math.max(0, a * 0.35), -14.5); mini.rotation.z = 0.1; });
      const tk = flat(draw((g) => { g.save(); g.rotate(0.1); D.rect(g, -12, 0, 24, 0.35); g.restore(); }, 26, 6.2, 'aliTrack'), (P) => { P.fill('#6e5440'); }, x + 15, -14.6, { res: 0.6 });
    }
    // 神木：巨大樹幹與寬大樹冠
    {
      const tp = draw((g) => { D.rect(g, -1.1, 0, 2.2, 9); D.poly(g, [[-2.2, 0], [2.2, 0], [1.0, 1.5], [-1.0, 1.5]]); D.ell(g, 0, 11.5, 5.5, 3.6); D.ell(g, -3.2, 10, 2.8, 2.2); D.ell(g, 3.4, 10.4, 2.8, 2.2); }, 13, 15.6, 'shenmu');
      cross(tp, (P) => { foliage('#3f6a3a', { n: 30 })(P); P.layer((g) => { g.fillRect(-1.1, 0, 2.2, 9); g.beginPath(); g.moveTo(-2.2, 0); g.lineTo(2.2, 0); g.lineTo(1, 1.5); g.lineTo(-1, 1.5); g.fill(); }, '#6a4a30', { depth: 0.7 }); P.marks('hatch', { color: '#4a3220', alpha: 0.4, size: 0.04 }); }, x + 32, -12.5);
    }
    // 茶園：圓弧茶樹列
    for (let r = 0; r < 5; r++) flat(P2.roughen(P2.shape.mound(rnd, { w: 12, h: 1.4, lobes: 9, depth: 0.22 }), rnd), (P) => { P.gradient('#6fae4a', '#4a8a34', 0.3); P.marks('hatch', { color: '#a8d878', alpha: 0.5, size: 0.05, angle: -0.3 }); P.innerShade('#2a4a1a', { alpha: 0.3 }); }, x + 46 + (r % 2), -6.5 - r * 1.9, { res: 0.8 });
    farmer(x + 42, -8.5, '#4f7fa8'); farmer(x + 50, -11.5, '#d9a64a');
    countryside(x + 2, x + 52, { houses: 1, palms: 3, egrets: 2, farmers: 0, rows: 4 });
  }

  // =============================== 10 臺南市 ===============================
  {
    const x = X0(9);
    stationSign('臺南市', 'TAINAN', x + 3, -4.4);
    const swallow = (len, d, h) => { const r = K.gable(len, d, h, tiles('#9a3a2a'), 0.6); const ridge = K.card(draw((g) => { D.rect(g, -len / 2, 0, len, 0.3); D.poly(g, [[-len / 2, 0], [-len / 2 - 1.2, 1.2], [-len / 2 - 0.7, 1.25], [-len / 2 + 0.3, 0.3]]); D.poly(g, [[len / 2, 0], [len / 2 + 1.2, 1.2], [len / 2 + 0.7, 1.25], [len / 2 - 0.3, 0.3]]); }, len + 3, 1.4, 'swallow'), plain('#7a2a1e')); ridge.position.set(0, h - 0.05, 0); return K.group(r, ridge); };
    // 赤崁樓：磚造台基上的兩座紅色樓閣
    {
      const base = K.box(14, 6, 2.0, { wall: wall('#b85a3e', { brick: true, win: '#3a2a20', rows: 1, cols: 5, arch: true }) });
      const pav = (px) => { const red = wall('#c8402e', { win: '#f2d38a', rows: 2, cols: 3, glow: true }); return K.at(K.group(K.box(5, 3.6, 2.4, { wall: red }), K.at(swallow(5, 3.6, 1.3), 0, 2.4, 0), K.at(K.box(4, 2.8, 1.8, { wall: red }), 0, 3.5, 0), K.at(swallow(4, 2.8, 1.2), 0, 5.3, 0)), px, 2.0, 0); };
      node(K.group(base, pav(-3.4), pav(3.6)), x + 13, -14, 9);
    }
    // 安平古堡：紅磚城牆＋白色瞭望塔
    {
      const walls = K.box(11, 6, 3, { wall: wall('#a8442e', { brick: true }), roof: plain('#7a5a3a') });
      const tower = K.group(K.box(3.4, 3.4, 4.5, { wall: wall('#f4efe4', { win: '#3a4a5a', rows: 2, cols: 2, arch: true }) }), K.at(K.box(3.8, 3.8, 0.3, { wall: plain('#e6e0d2') }), 0, 4.5, 0), K.at(K.box(2.6, 2.6, 1.4, { wall: wall('#f4efe4', { win: '#3a4a5a', rows: 1, cols: 2, arch: true }), roofType: 'pyramid', roofH: 1.6, roof: tiles('#c4402e') }), 0, 4.8, 0));
      tower.position.set(2.5, 3, -0.5);
      const flag = K.card(rect(1.2, 0.75, 0.6, 0), (P) => { P.fill('#c4402e'); }, { folds: [] }); flag.position.set(-3, 5.4, -1.5);
      const pole = K.at(K.cyl(0.06, 2.6, { n: 6, wall: plain('#ddd') }), -3, 3, -1.5);
      node(K.group(walls, tower, flag, pole), x + 33, -13, 10);
    }
    // 鳳凰木：火紅的樹冠
    for (let i = 0; i < 5; i++) tree(x + 41 + i * 3, i % 2 ? 9.5 : -8.5, between(5, 6.5), '#d8482e', '#f2a23a');
    countryside(x + 2, x + 52, { houses: 1, palms: 2, egrets: 2, farmers: 1, rows: 4 });
  }

  // =============================== 11 高雄市 ===============================
  const ships = [];
  {
    const x = X0(10);
    stationSign('高雄市', 'KAOHSIUNG', x + 3, -4.4);
    // 龍虎塔：蓮池上的兩座七層塔、龍口虎口與九曲橋
    {
      const pagoda = (c) => { const g = new THREE.Group(); for (let i = 0; i < 7; i++) { const s = 1 - i * 0.08; const fl = K.cyl(1.4 * s, 1.1, { n: 8, wall: wall(c, { win: '#3a2a20', rows: 1, cols: 4 }) }); fl.position.y = i * 1.45; g.add(fl); const rf = K.cyl(1.8 * s, 0.35, { n: 8, wall: plain('#e8a83a'), roofType: 'pyramid', roofH: 0.35, roof: tiles('#e8a83a') }); rf.position.y = i * 1.45 + 1.1; g.add(rf); } const top = K.cyl(0.15, 1.2, { n: 6, wall: plain('#e8c25a') }); top.position.y = 7 * 1.45 + 0.4; g.add(top); return g; };
      const head = (c, eye) => K.card(draw((g) => { D.ell(g, 0, 1.4, 1.6, 1.3); D.poly(g, [[-1.6, 1.0], [1.6, 1.0], [1.2, 0], [-1.2, 0]]); D.ell(g, -0.9, 2.5, 0.4, 0.5); D.ell(g, 0.9, 2.5, 0.4, 0.5); }, 3.6, 3.2, 'head'), (P) => { P.gradient(shade(c, 0.1), shade(c, -0.15), 0.2); P.layer((g) => { g.beginPath(); g.ellipse(0, 0.9, 0.8, 0.6, 0, 0, 7); g.fill(); }, '#4a1a10', { depth: 0.6 }); P.layer((g) => { g.beginPath(); g.arc(-0.6, 1.8, 0.22, 0, 7); g.arc(0.6, 1.8, 0.22, 0, 7); g.fill(); }, eye, { depth: 0.4 }); });
      const g = K.group(K.at(pagoda('#f2e6c8'), -2.4, 0, 0), K.at(pagoda('#f2e6c8'), 2.4, 0, 0), K.at(head('#3f9a6a', '#ffd23a'), -2.4, 0, 1.8), K.at(head('#e8a03a', '#2c2420'), 2.4, 0, 1.8));
      node(g, x + 11, -13, 12);
      const zig = draw((g) => { const P = [[-9, 0], [-6, 1.2], [-3, 0], [0, 1.2], [3, 0], [6, 1.2], [9, 0]]; for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [c2, d2] = P[i + 1]; g.save(); g.translate((a + c2) / 2, (b + d2) / 2); g.rotate(Math.atan2(d2 - b, c2 - a)); D.rect(g, -1.7, -0.25, 3.4, 0.5); g.restore(); } }, 21, 3, 'zig');
      flat(zig, plain('#e8524a'), x + 13, -10.5, { res: 0.8 });
    }
    // 85大樓：雙腳併成「高」字的高樓
    {
      const glass = wall('#4f6a88', { win: '#cfe0ee', rows: 6, cols: 3, glow: true });
      const g = new THREE.Group();
      for (const s of [-1, 1]) g.add(K.at(K.box(3, 3.4, 13, { wall: glass, roof: plain('#3a4a5a') }), s * 2.6, 0, 0));
      g.add(K.at(K.box(8.4, 3.6, 4, { wall: glass }), 0, 13, 0), K.at(K.box(5.2, 3.2, 5, { wall: glass }), 0, 17, 0), K.at(K.box(3.2, 2.6, 3.6, { wall: glass, roofType: 'pyramid', roofH: 1.2, roof: plain('#3a4a5a') }), 0, 22, 0), K.at(K.cyl(0.15, 3, { n: 6, wall: plain('#ddd') }), 0, 26.8, 0));
      node(g, x + 30, -18, 28);
    }
    // 高雄港：貨櫃、起重機、船
    {
      const cont = new THREE.Group(); const cc = ['#c4402e', '#2f6aa6', '#e8a83a', '#46a86a', '#8a5a9a'];
      for (let i = 0; i < 14; i++) { const b = K.box(2.6, 1.1, 1.1, { wall: (P) => { P.fill(cc[i % 5]); P.marks('stripe', { color: shade(cc[i % 5], -0.3), alpha: 0.5, size: 0.05, angle: Math.PI / 2 }); } }); b.position.set((i % 5) * 2.8, Math.floor(i / 5) * 1.12, (i % 2) * 1.2); cont.add(b); }
      node(cont, x + 44, -12, 3.5);
      for (let i = 0; i < 3; i++) {
        const crane = K.card(draw((g) => { D.rect(g, -2.6, 0, 0.5, 9); D.rect(g, 2.1, 0, 0.5, 9); D.rect(g, -2.6, 8.6, 9.2, 0.8); D.rect(g, -6.5, 8.6, 4, 0.5); D.poly(g, [[-0.3, 9.4], [0.3, 9.4], [0, 11.5]]); D.rect(g, -2.6, 4, 5.2, 0.5); }, 13.4, 11.8, 'crane'), (P) => { P.gradient('#e8524a', '#b8301f', 0.2); P.layer((g) => { for (let k = 0; k < 6; k++) g.fillRect(-2.6 + k * 1.6, 8.6, 0.8, 0.8); }, '#f4efe2', { depth: 0.3 }); }, { holes: [rect(4.0, 4.0, 0, 4.55)] });
        node(crane, x + 52 + i * 9, -16, 12);
      }
      // 船：在港內慢慢移動
      for (let i = 0; i < 3; i++) {
        const sh = K.group(K.hprism([[-1.4, 0], [1.4, 0], [1.6, 1.2], [-1.6, 1.2]], 9, { wall: (P) => { P.fill(['#2f4f7a', '#8a2a20', '#2f5a4a'][i]); P.layer((g) => g.fillRect(P.box.x0 - 1, P.box.y0 + P.box.h * 0.7, P.box.w + 2, P.box.h * 0.12), '#f4efe2', { depth: 0.3 }); }, roof: plain('#c9c2b4') }), K.at(K.box(2.4, 2.2, 2.0, { wall: wall('#f4efe2', { win: '#3a4a5a', rows: 1, cols: 3 }) }), -2.6, 1.2, 0));
        sh.visible = false; H.scene.add(sh); ships.push({ sh, x0: x + 50 + i * 16, z: -26 - i * 3.5, sp: 0.6 + i * 0.25 });
      }
      life.push((t) => { const t0 = H.__entry?.[10] ?? 1e9; for (const s of ships) { if (t < t0) { s.sh.visible = false; continue; } s.sh.visible = true; s.sh.position.set(s.x0 + (t - t0) * s.sp, -0.2 + Math.sin(t * 1.3 + s.x0) * 0.06, s.z); s.sh.rotation.x = Math.sin(t * 1.1 + s.z) * 0.02; } });
    }
    block(x + 20, 10.5, 4, ['#e8e2d4', '#c9d3d6', '#d8c4a8']); tree(x + 6, 9); tree(x + 24, -7); tree(x + 38, 9.5); betel(x + 15, 12);
  }

  // ================= 飛翔的白鷺鷥（鄉間路段） =================
  {
    const flyers = [];
    const bodyPts = draw((g) => { D.ell(g, 0, 0.3, 0.7, 0.22); D.ell(g, 0.75, 0.42, 0.18, 0.13); D.poly(g, [[0.9, 0.44], [1.3, 0.4], [0.9, 0.38]]); D.poly(g, [[-0.7, 0.3], [-1.3, 0.22], [-1.25, 0.36]]); }, 2.8, 0.9, 'egretBody');
    const wingPts = [[-0.35, 0], [0.35, 0], [-0.1, 1.5]];
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group();
      g.add(K.card(bodyPts, (P) => { P.fill('#fbf6ea'); P.layer((gg) => { gg.beginPath(); gg.moveTo(0.9, 0.44); gg.lineTo(1.3, 0.4); gg.lineTo(0.9, 0.38); gg.fill(); }, '#e3b23c', { depth: 0.3 }); }, { folds: [] }));
      const wl = K.card(wingPts, (P) => { P.gradient('#ffffff', '#e6dfcf', 0.5); }, { folds: [] }), wr = K.card(wingPts, (P) => { P.gradient('#ffffff', '#e6dfcf', 0.5); }, { folds: [] });
      const pl = new THREE.Group(), prr = new THREE.Group(); pl.position.y = 0.35; prr.position.y = 0.35; pl.add(wl); prr.add(wr); prr.rotation.y = Math.PI; g.add(pl, prr);
      g.visible = false; H.scene.add(g); flyers.push({ g, pl, prr, county: [3, 4, 6, 7, 8, 9][i], ph: rnd() * 6 });
    }
    life.push((t) => { for (const f of flyers) { const t0 = (H.__entry?.[f.county] ?? 1e9) + 1, a = t - t0; if (a < 0 || a > 9) { f.g.visible = false; continue; } f.g.visible = true; f.g.position.set(X0(f.county) + 8 + a * 5.5, 5 + a * 0.8 + Math.sin(a * 2 + f.ph) * 0.4, -4 - a * 1.2); f.g.rotation.y = 0.25; const fl = Math.sin(a * 8 + f.ph) * 0.45; f.pl.rotation.x = -Math.PI / 2 + fl; f.prr.rotation.x = Math.PI / 2 - fl; } });
  }
  return { rise, life, plane };
}
