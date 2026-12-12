// 書桌：鍵盤 → USB 線 → 主機；回程：主機 → 顯示線 → 螢幕像素（單位：公分）
import * as THREE from 'three';
import { V, curve, std, basic, box, tube, label, canvasTex, glowSprite, instBoxes, rng, smooth, popLabel } from '../common.js';

export const PROMPT = '天空為什麼是藍色的？';
export const REPLY = '天空看起來是藍色的，是因為陽光穿過大氣時，波長較短的藍光比紅光更容易被空氣分子散射（瑞利散射），被散開的藍光從四面八方進到我們眼睛裡，所以整片天空都泛著藍色。';

const SW = 60, SH = 33.75, SC = V(0, 30, -14.7); // 螢幕尺寸與中心
const CW = 1024, CH = 576;
const TXT_X = 104, TXT_Y = 214, FS = 30;
const toWorld = (cx, cy) => V(SC.x - SW / 2 + (cx / CW) * SW, SC.y + SH / 2 - (cy / CH) * SH, SC.z + 0.02);
export const PIXEL = toWorld(TXT_X + FS / 2, TXT_Y);

function wrap(g, text, maxW) {
  const lines = []; let cur = '';
  for (const ch of text) { if (g.measureText(cur + ch).width > maxW) { lines.push(cur); cur = ch; } else cur += ch; }
  if (cur) lines.push(cur);
  return lines;
}

function drawScreen(g, s) {
  const bg = g.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, '#1c2638'); bg.addColorStop(1, '#141b28');
  g.fillStyle = bg; g.fillRect(0, 0, CW, CH);
  g.fillStyle = '#26324a'; g.fillRect(0, 0, CW, 60);
  g.fillStyle = '#e6edf3'; g.font = `700 26px "Noto Sans TC", sans-serif`; g.textBaseline = 'middle';
  g.fillText('AI 助理', 70, 30);
  g.fillStyle = '#3fb950'; g.beginPath(); g.arc(40, 30, 9, 0, 7); g.fill();
  g.font = `500 ${FS}px "Noto Sans TC", sans-serif`;
  if (s.sent) {
    const w = g.measureText(PROMPT).width + 44;
    g.fillStyle = '#1f6feb'; g.beginPath(); g.roundRect(CW - 30 - w, 86, w, 62, 22); g.fill();
    g.fillStyle = '#fff'; g.fillText(PROMPT, CW - 30 - w + 22, 118);
    // AI 頭像
    const gr = g.createLinearGradient(30, 190, 74, 236); gr.addColorStop(0, '#ff8a3d'); gr.addColorStop(1, '#ffcf5a');
    g.fillStyle = gr; g.beginPath(); g.arc(56, TXT_Y, 22, 0, 7); g.fill();
    if (s.n === 0) {
      for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(200,210,230,${0.35 + 0.65 * (Math.sin(s.t * 6 - i) * 0.5 + 0.5)})`; g.beginPath(); g.arc(TXT_X + 14 + i * 22, TXT_Y, 7, 0, 7); g.fill(); }
    } else {
      g.fillStyle = '#e6edf3';
      const lines = wrap(g, REPLY.slice(0, s.n), CW - TXT_X - 60);
      lines.forEach((l, i) => g.fillText(l, TXT_X, TXT_Y + i * 46));
      if (s.n < REPLY.length) { const l = lines[lines.length - 1] || ''; g.fillStyle = '#ffb23d'; g.fillRect(TXT_X + g.measureText(l).width + 4, TXT_Y - 16 + (lines.length - 1) * 46, 14, 32); }
    }
  }
  // 輸入框
  g.fillStyle = '#0f1522'; g.strokeStyle = s.sent ? '#3a4660' : '#58a6ff'; g.lineWidth = 3;
  g.beginPath(); g.roundRect(30, CH - 92, CW - 60, 64, 20); g.fill(); g.stroke();
  if (!s.sent) {
    g.fillStyle = '#e6edf3'; g.fillText(PROMPT, 56, CH - 60);
    if (s.caret) { g.fillStyle = '#58a6ff'; g.fillRect(56 + g.measureText(PROMPT).width + 4, CH - 76, 3, 32); }
  } else { g.fillStyle = '#6e7681'; g.fillText('輸入訊息…', 56, CH - 60); }
  g.fillStyle = s.sent ? '#30363d' : '#1f6feb'; g.beginPath(); g.arc(CW - 70, CH - 60, 22, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.font = '700 26px sans-serif'; g.fillText('↑', CW - 78, CH - 60);
}

export function build() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x06070d);
  scene.fog = new THREE.Fog(0x06070d, 140, 380);
  scene.add(new THREE.HemisphereLight(0x8899ff, 0x0b0b10, 0.7));
  const sun = new THREE.DirectionalLight(0xffd8a8, 1.6); sun.position.set(-60, 90, 60); scene.add(sun);
  const scrLight = new THREE.PointLight(0x88aaff, 900, 0, 2); scrLight.position.set(0, 30, 6); scene.add(scrLight);

  // 桌面（木紋）
  const wood = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#3a2618'; g.fillRect(0, 0, w, h);
    const r = rng(7);
    for (let i = 0; i < 260; i++) {
      const y = r() * h; g.strokeStyle = `rgba(${90 + r() * 60},${55 + r() * 30},${30 + r() * 20},${0.15 + r() * 0.25})`; g.lineWidth = 1 + r() * 4;
      g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 6 + r() * 2); g.stroke();
    }
  });
  box(170, 4, 92, std(0xffffff, { map: wood, r: 0.55 }), 10, -2, -5, scene);
  // 背牆＋散景光點
  box(500, 220, 2, std(0x10121c, { r: 1 }), 0, 60, -70, scene);
  const r = rng(11);
  for (let i = 0; i < 26; i++) {
    const s = glowSprite(new THREE.Color().setHSL(0.55 + r() * 0.5, 0.8, 0.55), 6 + r() * 16, 0.35 + r() * 0.3, 1.2);
    s.position.set(-150 + r() * 300, 10 + r() * 110, -68 + r() * 3); scene.add(s);
  }

  // 螢幕
  const metal = std(0x1a1c22, { r: 0.35, m: 0.6 });
  box(26, 1.4, 18, metal, 0, 0.7, -16, scene);
  box(5, 26, 3, metal, 0, 13, -22.5, scene);
  box(48, 28, 4, std(0x14161c, { r: 0.5, m: 0.4 }), 0, 30, -19.2, scene);
  box(SW + 2.4, SH + 2.4, 2.6, std(0x0b0c10, { r: 0.3, m: 0.5 }), SC.x, SC.y, -16.05, scene);
  const scrTex = canvasTex(CW, CH, () => {});
  const scrState = { sent: false, n: 0, caret: true, t: 0 };
  drawScreen(scrTex.userData.g, scrState); scrTex.needsUpdate = true;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), basic(0xffffff, { map: scrTex, hdr: 1.25 }));
  screen.position.copy(SC); scene.add(screen);

  // 子像素特寫層（RGB）
  const N = 14, pitch = 0.14;
  const mask = document.createElement('canvas'); mask.width = mask.height = N;
  const mg = mask.getContext('2d'); mg.fillStyle = '#000'; mg.fillRect(0, 0, N, N);
  mg.fillStyle = '#fff'; mg.font = `900 ${N - 1}px "Noto Sans TC", sans-serif`; mg.textBaseline = 'middle'; mg.textAlign = 'center'; mg.fillText('天', N / 2, N / 2 + 1);
  const md = mg.getImageData(0, 0, N, N).data;
  const sub = [];
  const RGB = [new THREE.Color(3.4, 0.12, 0.08), new THREE.Color(0.08, 1.7, 0.12), new THREE.Color(0.12, 0.25, 3.6)];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const on = md[(j * N + i) * 4] > 110;
    for (let k = 0; k < 3; k++) {
      const c = RGB[k].clone().multiplyScalar(on ? 1 : 0.05);
      sub.push({ x: PIXEL.x + (i - N / 2 + 0.5) * pitch + (k - 1) * pitch / 3, y: PIXEL.y - (j - N / 2 + 0.5) * pitch, z: PIXEL.z + 0.03, sx: pitch / 3 * 0.78, sy: pitch * 0.86, sz: 0.01, c });
    }
  }
  const subpix = instBoxes(sub, basic(0xffffff), scene);
  const subBg = new THREE.Mesh(new THREE.PlaneGeometry(N * pitch + 0.3, N * pitch + 0.3), basic(0x000000));
  subBg.position.copy(PIXEL).add(V(0, 0, 0.02)); scene.add(subBg);
  subpix.visible = subBg.visible = false;
  const subLbl = label('放大看：每個像素 = 紅、綠、藍三個子像素', { color: '#ffd27a' });
  subLbl.position.copy(PIXEL).add(V(0, 1.6, 0.3)); scene.add(subLbl);

  // 鍵盤
  box(46, 2, 16, std(0x16181e, { r: 0.4, m: 0.5 }), 0, 1, 22, scene);
  const rim = box(46.6, 0.3, 16.6, basic(0x00e5ff, { hdr: 1.6 }), 0, 0.15, 22, scene);
  const keys = [];
  for (let row = 0; row < 5; row++) for (let i = 0; i < 14; i++) {
    const x = -19 + i * 2.9, z = 16.5 + row * 2.9;
    if (x > 15.5 && (row === 1 || row === 2)) continue;
    keys.push({ x, y: 2.6, z, sx: 2.55, sy: 1.2, sz: 2.55, c: new THREE.Color(0.11, 0.12, 0.15).multiplyScalar(0.9 + ((i * 7 + row * 3) % 5) * 0.06) });
  }
  instBoxes(keys, std(0xffffff, { r: 0.55, m: 0.2 }), scene);
  const enterKey = box(4.4, 1.3, 5.4, std(0x1b2a36, { r: 0.4, e: 0x00b8ff, ei: 0.35 }), 18.2, 2.65, 20.85, scene);
  const keyLbl = label('Enter', { size: 0.9, box: false, color: '#9ff', world: true }); keyLbl.position.set(18.2, 3.6, 20.85); scene.add(keyLbl);
  const mouse = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), std(0x16181e, { r: 0.35, m: 0.4 }));
  mouse.scale.set(3, 1.6, 5); mouse.position.set(35, 0.8, 23); scene.add(mouse);

  // 主機殼
  box(20, 44, 44, std(0x111318, { r: 0.35, m: 0.6 }), 52, 22, -8, scene);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(38, 38), std(0x0a1a28, { r: 0.05, m: 0.2, e: 0x08304a, ei: 0.8, t: 0.85 }));
  glass.rotation.y = -Math.PI / 2; glass.position.set(41.95, 22, -8); scene.add(glass);
  const fanCols = [0x00f0ff, 0xff2bd6, 0x7c5cff];
  [10, 22, 34].forEach((y, i) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.35, 10, 48), basic(fanCols[i], { hdr: 2 }));
    t.position.set(52, y, 14.15); scene.add(t);
  });
  box(0.8, 0.8, 0.3, basic(0x7cff6b, { hdr: 3 }), 58, 41, 14.2, scene);

  // 線材
  const rubber = std(0x101114, { r: 0.7 });
  const usbCable = curve([[0, 1, 14], [0, 0.5, 11], [6, 0.45, 6], [20, 0.45, 3], [33, 0.45, 6], [39, 0.45, 8], [41.8, 6, 8]]);
  tube(usbCable, 0.35, rubber, 200, 8, scene);
  box(1.2, 1.6, 2.2, std(0x8a8f99, { m: 0.9, r: 0.3 }), 42.2, 6, 8, scene);
  const dpCable = curve([[42, 28, -24], [36, 12, -27], [30, 0.45, -28], [10, 0.45, -27], [1, 3, -24.6], [0, 18, -24.2], [0, 27, -21.4]]);
  tube(dpCable, 0.4, rubber, 200, 8, scene);

  // 軌道
  const intro = curve([[18.2, 7, 24], [18.2, 3.3, 21], [17.5, 1, 19.8], [10, 1, 16], [0, 1, 14.4], [0, 0.6, 11.5], [6, 0.55, 6], [20, 0.55, 3], [33, 0.55, 6], [39, 0.6, 8], [41.6, 6, 8], [46, 7, 6]]);
  const toScreen = curve([[50, 27, -12], [43, 28, -23.5], [36, 12.2, -27], [30, 0.6, -28], [10, 0.6, -27], [1, 3.2, -24.7], [0, 18, -24.4], [0, 26, -21.8], [-20, 29, -23.5], [-38, 31, -16], [-44, 33, 0], [-40, 35, 17], [-29, 35.4, 13], [PIXEL.x - 0.6, PIXEL.y, 1], [PIXEL.x, PIXEL.y, PIXEL.z + 0.12]]);

  const establish = { pos: V(-26, 40, 72), look: V(6, 16, 2) };
  const endView = { pos: V(-2, 31, 50), look: V(0, 27, -14) };
  const closePos = PIXEL.clone().add(V(0.9, 0.35, 4.2));

  let lastKey = '';
  return {
    name: 'desk', scene, sig: 0.55, lightK: 1, near: 0.05, far: 900,
    bloom: { s: 0.55, r: 0.4, t: 0.85 }, env: 0.5,
    tracks: { intro, toScreen },
    cams: { intro: { dist: 9, h: 3.4 }, toScreen: { dist: 10, h: 3 } },
    shots: {
      intro: [{ a: 0, b: 0.22, dir: 'in', ...establish }],
      toScreen: [{ a: 0.86, b: 0.99, dir: 'out', pos: closePos, look: PIXEL }],
    },
    establish, endView, closePos,
    update(time, dt, S) {
      const run = S.phase !== 'start';
      const isKey = S.legId === 'key';
      const pressed = isKey && S.u < 0.08 && run;
      enterKey.position.y += ((pressed ? 2.0 : 2.65) - enterKey.position.y) * (1 - Math.exp(-dt * 30));
      enterKey.material.emissiveIntensity = pressed ? 2.4 : (S.phase === 'start' ? 0.6 + 0.4 * Math.sin(time * 4) : 0.35);
      rim.material.color.setRGB(0, 1.4 + 0.4 * Math.sin(time * 2), 1.6);
      scrState.sent = run && !(isKey && S.u < 0.05);
      let n = 0;
      if (S.legId === 'scr' && S.u > 0.93) n = 2;
      if (S.phase === 'end') n = Math.min(REPLY.length, 2 + Math.floor(Math.max(0, S.endT - 1.2) * 16));
      scrState.n = n; scrState.t = time; scrState.caret = Math.sin(time * 6) > 0;
      const key = `${scrState.sent}|${n}|${n === 0 && scrState.sent ? Math.floor(time * 12) : 0}|${!scrState.sent && scrState.caret}`;
      if (key !== lastKey) { lastKey = key; drawScreen(scrTex.userData.g, scrState); scrTex.needsUpdate = true; }
      const close = (S.legId === 'scr' && S.u > 0.9) || (S.phase === 'end' && S.endT < 2.4);
      subpix.visible = subBg.visible = close && n > 0;
      popLabel(subLbl, subpix.visible, dt);
    },
  };
}
