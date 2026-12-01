// 紙上縱貫線：紙雕立體書風格的台灣鐵道動畫
// ---------------------------------------------------------------------------------------------------------------
// PAPER SPEC
// BRIEF    台灣西部縱貫線，北到南 11 縣市；暖色紙張、移軸微縮、俯視斜角；鄉間（稻田、白鷺鷥、農夫、三合院、檳榔樹）
//          火車：黑色 LCK31 蒸汽機車（後方駕駛室、兩側水櫃紅車牌、圓筒鍋爐、汽包、高煙囪冒煙、白框動輪紅連桿）+ 三節藍皮客車
// STOCK    暖奶油色卡紙，纖維適中
// PALETTE  地面 #e6d6ae / #d8c497；稻田 #a9b86a #8ea25a；水田 #b8cdbf；道碴 #b9ab93；枕木 #6e5440；
//          主色：機車黑 #3a332e、紅 #c4402e、藍皮 #2f6aa6；點綴：黃銅 #d9ac4c、燈窗 #ffd27a；墨 #2c2420；陰影 #a0602c
// LIGHT    暖白主光自左後上方（~50° 仰角），正面補光 1/3，陰影帶琥珀
// LENS     fov 26，俯角 40-46°，清晰帶約 40 %，邊緣模糊 14 px@1080
// FORMAT   1920x1080，24 fps，90 秒
// ---------------------------------------------------------------------------------------------------------------
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createHarness } from './harness.js';
import { buildTrain, RAIL } from './train.js';

const qs = new URLSearchParams(location.search);
const MODE = qs.has('film') ? 'film' : 'preview';
const C = { ground: '#e6d6ae', groundB: '#d8c497', paddy: '#a9b86a', paddyB: '#8ea25a', water: '#b8cdbf', ballast: '#b9ab93', sleeper: '#6e5440', rail: '#8f887c', grass: '#7f9a52', ink: '#2c2420' };

const B = MODE === 'preview' ? { x0: -40, x1: 40, z0: -26, z1: 22 } : { x0: -40, x1: 720, z0: -46, z1: 36 };
const H = createHarness({
  ground: C.ground, bounds: B, autoOpen: false, roam: true, crossTurn: 40,
  view: { pitch: 40, dist: 34, target: [0, 2.5, 0] },
  light: { keyDir: [-0.75, 1.0, 0.65], leak: '#a0602c', shadowExtent: MODE === 'film' ? 46 : 40, mapSize: 4096 },
  lens: { focusBand: 0.34, ramp: 0.34, maxBlur: 14, hazeAmount: 0.15 },
});

if (MODE === 'film') {
  H.printGround(({ washes }) => washes([C.ground, C.groundB]), { ppu: 6 });
  const { setupFilm } = await import('./film.js');
  setupFilm(H);
  H.start();
} else {
// ---- 地面：稻田、水田、道碴與枕木 ---------------------------------------------------------------------------------
const rnd0 = P2.rng(11);
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, drifts }) => {
  washes([C.ground, C.ground, C.groundB, '#e9dcb9']);
  // 稻田：一格格撕紙，帶田埂與秧苗列
  for (let x = B.x0 - 6; x < B.x1 + 6; x += 9 + rnd() * 3) for (const side of [-1, 1]) {
    const z0 = side > 0 ? 4.5 : -22, z1 = side > 0 ? 22 : -4.5;
    for (let z = z0; z < z1; z += 7 + rnd() * 2) {
      const w = 8 + rnd() * 2.5, d = 6 + rnd() * 1.6, wet = rnd() < 0.25;
      const col = wet ? C.water : (rnd() < 0.5 ? C.paddy : C.paddyB);
      torn([[x, z], [x + w, z + rnd() * 0.4], [x + w, z + d], [x + rnd() * 0.3, z + d]], P2.rgba(col, 0.92));
      g.strokeStyle = P2.rgba(wet ? '#7e9a86' : P2.shade(col, -0.25), 0.55); g.lineWidth = 0.09 * ppu;
      for (let k = z + 0.6; k < z + d - 0.4; k += 0.55) { g.beginPath(); g.moveTo(X(x + 0.5), Z(k)); g.lineTo(X(x + w - 0.5), Z(k + 0.1)); g.stroke(); }
    }
  }
  // 道碴：一條撕邊的淺灰褐紙帶
  torn([[B.x0 - 5, -2.4], [B.x1 + 5, -2.4], [B.x1 + 5, 2.4], [B.x0 - 5, 2.4]], '#d9ccb0');
  torn([[B.x0 - 5, -1.75], [B.x1 + 5, -1.75], [B.x1 + 5, 1.75], [B.x0 - 5, 1.75]], C.ballast);
  for (let k = 0, n = Math.round((B.x1 - B.x0) * 30); k < n; k++) { const x = B.x0 + rnd() * (B.x1 - B.x0), z = (rnd() - 0.5) * 3.4; g.fillStyle = rnd() < 0.5 ? P2.rgba('#8f826c', 0.6) : P2.rgba('#efe4cc', 0.6); g.beginPath(); g.ellipse(X(x), Z(z), 0.07 * ppu, 0.05 * ppu, rnd() * 3, 0, 7); g.fill(); }
  // 枕木
  for (let x = B.x0; x < B.x1; x += 0.95) { g.fillStyle = P2.rgba(C.sleeper, 0.92); g.fillRect(X(x - 0.22), Z(-1.45), 0.44 * ppu, 2.9 * ppu); g.fillStyle = P2.rgba('#9a7a5c', 0.6); g.fillRect(X(x - 0.22), Z(-1.45), 0.1 * ppu, 2.9 * ppu); }
  drifts((x, y) => { g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#6f8a4a' : '#9aae62', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 4 - rnd() * 4); g.stroke(); });
});

// ---- 鐵軌：兩條細長的灰色卡紙（立在枕木上） -------------------------------------------------------------------
{
  const len = B.x1 - B.x0 + 10, seg = 40;
  for (let x = B.x0 - 5; x < B.x1 + 5; x += seg) for (const z of [-0.78, 0.78]) {
    const pts = [[0, 0], [seg, 0], [seg, RAIL], [0, RAIL]];
    const m = H.popup(pts, (P) => { P.gradient('#b9b2a4', C.rail, 0.1); P.layer((gg) => gg.fillRect(0, RAIL * 0.7, seg, RAIL * 0.3), '#d8d2c4', { depth: 0.3, shadow: 0.3 }); }, { x: x + seg / 2, z, yaw: 0, res: 0.6 });
  }
}

// ---- 站牌：鐵道旁的縣市名站牌 -----------------------------------------------------------------------------------
function stationSign(name, en, x, z) {
  const w = 5.2, h = 2.0, post = 1.7;
  const pts = [[-w / 2 + 0.5, 0], [-w / 2 + 0.75, 0], [-w / 2 + 0.75, post], [w / 2 - 0.75, post], [w / 2 - 0.75, 0], [w / 2 - 0.5, 0], [w / 2 - 0.5, post], [w / 2, post], [w / 2, post + h], [-w / 2, post + h], [-w / 2, post], [-w / 2 + 0.5, post]];
  return H.popup(pts, (P) => {
    const { g, box, px } = P;
    P.fill('#5c524a');
    P.layer((gg) => gg.fillRect(-w / 2 + 0.12, post + 0.12, w - 0.24, h - 0.24), '#f7f1e2', { depth: 0.6 });
    P.layer((gg) => gg.fillRect(-w / 2 + 0.12, post + 0.12, w - 0.24, 0.34), '#2f6aa6', { depth: 0.4 });
    const ppu = g.canvas.width / box.w; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#2c2420'; g.font = `900 ${Math.round(0.95 * ppu)}px "Noto Sans TC", sans-serif`; g.fillText(name, (0 - box.x0) * ppu, (box.y1 - (post + h * 0.62)) * ppu);
    g.fillStyle = '#5a4a3a'; g.font = `700 ${Math.round(0.3 * ppu)}px "Noto Sans TC", sans-serif`; g.fillText(en, (0 - box.x0) * ppu, (box.y1 - (post + 0.33)) * ppu);
    g.restore();
  }, { x, z, yaw: 0 });
}

// ---- 鄉間小物：稻草堆、矮灌木 -------------------------------------------------------------------------------------
const tuft = (x, z, w, col) => H.popup(P2.roughen(P2.shape.mound(rnd0, { w, h: w * 0.55, lobes: 7, depth: 0.25 }), rnd0), (P) => { P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.15), 0.4); P.marks('hatch', { color: P2.shade(col, -0.4), alpha: 0.35, size: 0.05, angle: 0.4 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.35, blurPx: 6 }); }, { x, z });

const pieces = [];
if (MODE === 'preview') {
  pieces.push(stationSign('臺北', 'TAIPEI', -7, -4.2));
  for (const [x, z, w] of [[8, 4.2, 2.6], [12, -4.6, 2.2], [-15, 4.6, 2.8], [18, 4.8, 2.4], [-2, 5.2, 2.0], [22, -4.4, 2.6]]) pieces.push(tuft(x, z, w, C.grass));
}

// ---- 火車 -------------------------------------------------------------------------------------------------------
const train = buildTrain(H.paper, { ppu: 60 });
H.scene.add(train.root);
const HEAD0 = 7.5;
H.onStep((t) => train.place(HEAD0 + (MODE === 'preview' ? t * 0.6 : 0), t, { speed: 0.6 }));

// ---- 鏡頭 -------------------------------------------------------------------------------------------------------
if (MODE === 'preview') {
  H.cue(0.05, () => pieces.forEach((h, i) => H.fold(h, true, i * 0.05)));
  // 火車特寫：從前側方斜看機車頭，客車往後延伸
  H.setCameraController((t, dt, ctx) => {
    const head = HEAD0 + t * 0.6;
    ctx.target.set(head - 9.5, 2.6, 0);
    ctx.camera.position.set(head + 9, 15.5, 24.5);
    ctx.camera.lookAt(ctx.target);
    ctx.setFocus(head - 5, 2.8, 0);
    ctx.fitShadow(ctx.lights, ctx.target);
  });
}
H.start();
window.__train = train;
}
