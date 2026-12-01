// 紙上縱貫線：90 秒影片的時間軸、地面、鏡頭與名牌
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { paperMaterial, makeCard } from 'papercraft/lib/paperkit-3d.js';
import { buildTrain, RAIL } from './train.js';
import { buildWorld, SEG, COUNTIES } from './landmarks.js';

export const FPS = 24, DURATION = 90;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---- 火車行程：起步加速、等速、到站減速（數值積分成表，影格完全可重現） ----
export const V = 7.25;
const START_X = -3;
const speedAt = (t) => V * sm(0.9, 3.4, t) * (1 - sm(84.5, 88.8, t));
const DT = 1 / 480, TABLE = [];
{ let x = START_X; for (let i = 0; i <= DURATION / DT + 2; i++) { TABLE.push(x); x += speedAt(i * DT) * DT; } }
export const headAt = (t) => { const f = Math.max(0, t) / DT, i = Math.floor(f); return TABLE[Math.min(TABLE.length - 2, i)] + (TABLE[Math.min(TABLE.length - 1, i + 1)] - TABLE[Math.min(TABLE.length - 2, i)]) * (f - i); };
export const timeAt = (x) => { for (let i = 0; i < TABLE.length; i++) if (TABLE[i] >= x) return i * DT; return DURATION; };

export function setupFilm(H) {
  const W = buildWorld(H);
  // 每個縣市的進站時間（名牌滑入、生活小物開始）
  const entries = COUNTIES.map((c, i) => (i === 0 ? 0.6 : timeAt(i * SEG + 1)));
  H.__entry = entries;

  // ---------------- 高解析度地面（沿路線分段印刷） ----------------
  const tiles = [];
  const Z0 = -46, Z1 = 36, TW = 60, PPU = 30;
  const rnd = P2.rng(77);
  const county = (x) => Math.max(0, Math.min(10, Math.floor(x / SEG)));
  const urban = (x) => [0, 5, 10].includes(county(x));
  for (let x0 = -40; x0 < 720; x0 += TW) {
    const W0 = TW * PPU, H0 = (Z1 - Z0) * PPU;
    const c = document.createElement('canvas'); c.width = W0; c.height = H0;
    const g = c.getContext('2d');
    const X = (x) => (x - x0) * PPU, Z = (z) => (z - Z0) * PPU;
    const torn = (pts, fill, fringe = 'rgba(255,248,230,0.7)') => {
      const out = [];
      for (let i = 0; i < pts.length; i++) { const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 0.2)); for (let k = 0; k < n; k++) { const t = k / n, j = (rnd() - 0.5) * 0.12 + Math.sin((ax + az + t * L) * 1.7) * 0.05; out.push([ax + (bx - ax) * t + j, az + (bz - az) * t + j]); } }
      g.beginPath(); out.forEach(([px, pz], i) => (i ? g.lineTo(X(px), Z(pz)) : g.moveTo(X(px), Z(pz)))); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = fringe; g.lineWidth = 0.15 * PPU; g.stroke();
    };
    // 底色與水彩暈染
    g.fillStyle = '#e4d3a8'; g.fillRect(0, 0, W0, H0);
    for (let i = 0; i < 70; i++) { const px = rnd() * W0, py = rnd() * H0, r = (4 + rnd() * 12) * PPU, gr = g.createRadialGradient(px, py, 0, px, py, r); const col = ['#d8c497', '#e9dcb9', '#cdbd8e', '#e2cfa0'][i % 4]; gr.addColorStop(0, P2.rgba(col, 0.25)); gr.addColorStop(1, P2.rgba(col, 0)); g.fillStyle = gr; g.fillRect(px - r, py - r, 2 * r, 2 * r); }
    // 田地或街廓
    for (let x = x0 - 4; x < x0 + TW + 4; x += 8.5 + rnd() * 3) for (const side of [-1, 1]) {
      const zA = side > 0 ? 4.6 : Z0 + 1, zB = side > 0 ? Z1 - 1 : -4.6;
      for (let z = zA; z < zB; z += 6.5 + rnd() * 2) {
        const w = 7.6 + rnd() * 2.6, d = 5.6 + rnd() * 1.6;
        if (urban(x)) { torn([[x, z], [x + w, z], [x + w, z + d], [x, z + d]], P2.rgba(['#d6cbb4', '#cfc3aa', '#ddd2bc'][Math.floor(rnd() * 3)], 0.9)); g.strokeStyle = 'rgba(120,100,80,0.25)'; g.lineWidth = 0.08 * PPU; g.strokeRect(X(x + 0.6), Z(z + 0.6), (w - 1.2) * PPU, (d - 1.2) * PPU); continue; }
        const wet = rnd() < 0.28, col = wet ? '#b5cbbd' : ['#a9b86a', '#93a85c', '#b7c070'][Math.floor(rnd() * 3)];
        torn([[x, z], [x + w, z + rnd() * 0.4], [x + w, z + d], [x + rnd() * 0.3, z + d]], P2.rgba(col, 0.92));
        g.strokeStyle = P2.rgba(wet ? '#7e9a86' : P2.shade(col, -0.25), 0.5); g.lineWidth = 0.08 * PPU;
        for (let k = z + 0.6; k < z + d - 0.4; k += 0.5) { g.beginPath(); g.moveTo(X(x + 0.5), Z(k)); g.lineTo(X(x + w - 0.5), Z(k + 0.08)); g.stroke(); }
      }
    }
    // 地區特色
    const sea = (zEdge, xa, xb) => { torn([[xa, Z0 - 2], [xb, Z0 - 2], [xb, zEdge + 1.2], [xa, zEdge + 1.2]], '#efe3c4'); torn([[xa, Z0 - 2], [xb, Z0 - 2], [xb, zEdge], [xa, zEdge]], '#7fb2c2', 'rgba(250,240,220,0.4)'); g.strokeStyle = 'rgba(240,248,245,0.7)'; g.lineWidth = 0.1 * PPU; for (let k = 0; k < 160; k++) { const px = xa + rnd() * (xb - xa), pz = Z0 + rnd() * (zEdge - Z0 - 0.5); g.beginPath(); g.moveTo(X(px), Z(pz)); g.quadraticCurveTo(X(px + 0.5), Z(pz) - 0.1 * PPU, X(px + 1.1), Z(pz)); g.stroke(); } };
    if (x0 + TW > 92 && x0 < 110) { torn([[92, Z0 - 2], [110, Z0 - 2], [110, -19], [92, -21]], '#8fbccb', 'rgba(250,240,220,0.4)'); }                  // 淡水河
    if (x0 + TW > 115 && x0 < 180) { torn([[112, -11.6], [182, -11.6], [182, -7.6], [112, -7.6]], '#8a8680', 'rgba(250,240,220,0.3)'); g.fillStyle = '#f4efe2'; for (let px = 114; px < 180; px += 3) g.fillRect(X(px), Z(-9.75), 1.6 * PPU, 0.18 * PPU); } // 跑道
    if (x0 + TW > 162 && x0 < 216) sea(-29, 160, 218);                                                                                                // 新竹海岸
    if (x0 + TW > 384 && x0 < 400) { torn([[386, Z0 - 2], [398, Z0 - 2], [399, Z1 + 2], [385, Z1 + 2]], '#efe3c4'); torn([[387.5, Z0 - 2], [396.5, Z0 - 2], [397.5, Z1 + 2], [386.5, Z1 + 2]], '#8fbccb', 'rgba(250,240,220,0.4)'); } // 濁水溪
    if (x0 + TW > 542 && x0 < 580) { torn([[544, -20.5], [578, -20.5], [578, -8.6], [544, -8.6]], '#8fbccb', 'rgba(250,240,220,0.4)'); for (let k = 0; k < 18; k++) { const px = 546 + rnd() * 30, pz = -19 + rnd() * 9; g.fillStyle = '#6f9a4c'; g.beginPath(); g.arc(X(px), Z(pz), 0.5 * PPU, 0.3, 5.9); g.fill(); g.fillStyle = '#f2b6c4'; g.beginPath(); g.arc(X(px + 0.2), Z(pz - 0.1), 0.2 * PPU, 0, 7); g.fill(); } } // 蓮池潭
    if (x0 + TW > 580) sea(-18, 580, 724);                                                                                                            // 高雄港
    // 道碴與枕木
    torn([[x0 - 2, -2.5], [x0 + TW + 2, -2.5], [x0 + TW + 2, 2.5], [x0 - 2, 2.5]], '#d9ccb0');
    torn([[x0 - 2, -1.8], [x0 + TW + 2, -1.8], [x0 + TW + 2, 1.8], [x0 - 2, 1.8]], '#b9ab93');
    for (let k = 0; k < TW * 30; k++) { const px = x0 + rnd() * TW, pz = (rnd() - 0.5) * 3.4; g.fillStyle = rnd() < 0.5 ? P2.rgba('#8f826c', 0.6) : P2.rgba('#efe4cc', 0.6); g.beginPath(); g.ellipse(X(px), Z(pz), 0.07 * PPU, 0.05 * PPU, rnd() * 3, 0, 7); g.fill(); }
    for (let x = Math.ceil(x0 / 0.95) * 0.95; x < x0 + TW; x += 0.95) { g.fillStyle = P2.rgba('#6e5440', 0.92); g.fillRect(X(x - 0.22), Z(-1.45), 0.44 * PPU, 2.9 * PPU); g.fillStyle = P2.rgba('#9a7a5c', 0.6); g.fillRect(X(x - 0.22), Z(-1.45), 0.1 * PPU, 2.9 * PPU); }
    // 草叢點綴
    for (let k = 0; k < 900; k++) { const px = x0 + rnd() * TW, pz = Z0 + rnd() * (Z1 - Z0); if (Math.abs(pz) < 3) continue; g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#6f8a4a' : '#9aae62', 0.6); g.lineWidth = 0.05 * PPU; g.beginPath(); g.moveTo(X(px), Z(pz)); g.lineTo(X(px + (rnd() - 0.5) * 0.15), Z(pz - 0.25)); g.stroke(); }
    g.globalCompositeOperation = 'multiply'; g.fillStyle = g.createPattern(H.paper.sheet, 'repeat'); g.fillRect(0, 0, W0, H0); g.globalCompositeOperation = 'source-over';
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = H.renderer.capabilities.getMaxAnisotropy();
    const mat = paperMaterial({ map: tex, normalMap: H.paper.normalMap.clone(), normalScale: 0.9 });
    mat.normalMap.repeat.set(TW / 5, (Z1 - Z0) / 5); mat.normalMap.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(TW, Z1 - Z0), mat);
    m.rotation.x = -Math.PI / 2; m.position.set(x0 + TW / 2, 0.012, (Z0 + Z1) / 2); m.receiveShadow = true;
    H.scene.add(m); tiles.push(m);
  }

  // ---------------- 鐵軌（一直立著的灰色細卡） ----------------
  for (let x = -40; x < 720; x += 40) for (const z of [-0.78, 0.78]) {
    const r = makeCard([[0, 0], [40, 0], [40, RAIL], [0, RAIL]], { paper: H.paper, paint: (P) => { P.gradient('#b9b2a4', '#8f887c', 0.1); P.layer((gg) => gg.fillRect(0, RAIL * 0.7, 40, RAIL * 0.3), '#d8d2c4', { depth: 0.3, shadow: 0.3 }); }, pxPerUnit: 24, seed: 9000 + x, thickness: 0.08 });
    r.position.set(x, 0, z); r.castShadow = true; r.receiveShadow = true; H.scene.add(r);
  }

  // ---------------- 火車 ----------------
  const train = buildTrain(H.paper, { ppu: 56 });
  H.scene.add(train.root);
  H.onStep((t) => train.place(headAt(t), t, { speed: speedAt(t), steam: 1 }));
  for (const f of W.life) H.onStep((t) => f(t, headAt(t)));

  // ---------------- 摺立的時間：火車接近時，前方的景物一一立起 ----------------
  const riseTimes = [];
  for (const it of W.rise) {
    const lead = 17 + Math.max(0, -it.z) * 0.35 - Math.max(0, it.z) * 0.2;
    let t = timeAt(it.x - lead);
    if (it.x < 30) t = 0.5 + Math.max(0, it.x + 5) * 0.035;       // 開場：臺北一路從紙面立起
    t = Math.max(0.4, t) + (it.z > 0 ? 0.08 : 0);
    riseTimes.push(t);
    H.cue(t, () => H.fold(it.h, true));
  }

  // ---------------- 鏡頭：斜俯視、跟著火車橫移，每一段有一個小動作 ----------------
  const camAt = (t) => {
    const head = headAt(t);
    const ci = Math.min(10, Math.max(0, Math.floor((head - 4) / SEG)));
    const u = ((head - 4) / SEG) - ci;
    // 基本：鏡頭在軌道外側（+z），稍微超前火車頭
    let tx = head - 6.5, ty = 2.6, tz = -4.5;
    let dist = 52 + Math.sin(t * 0.21) * 3, pitch = 41 + Math.sin(t * 0.17 + 1) * 2.2, az = 0.16 + Math.sin(t * 0.13) * 0.06;
    const k101 = sm(4, 16, t) * (1 - sm(22, 30, t));                    // 臺北：拉高看 101
    dist += k101 * 10; ty += k101 * 4; pitch -= k101 * 4;
    const kAir = sm(timeAt(120), timeAt(134), t) * (1 - sm(timeAt(160), timeAt(172), t));   // 桃園：抬頭看飛機
    ty += kAir * 3.5; dist += kAir * 6; tz -= kAir * 2;
    const k85 = sm(timeAt(560), timeAt(574), t) * (1 - sm(timeAt(590), timeAt(600), t));    // 高雄：85 大樓
    dist += k85 * 9; ty += k85 * 5; pitch -= k85 * 3;
    const end = sm(84, 90, t);                                           // 結尾：拉遠升高，俯瞰港口
    dist += end * 26; pitch += end * 9; tz -= end * 4; tx += end * 4;
    const a = pitch * Math.PI / 180;
    const pos = new THREE.Vector3(tx + Math.sin(az) * Math.cos(a) * dist, ty + Math.sin(a) * dist, tz + Math.cos(az) * Math.cos(a) * dist);
    return { pos, tgt: new THREE.Vector3(tx, ty, tz), focus: new THREE.Vector3(head - 5, 2.8, 0), ci, u };
  };
  H.setCameraController((t, dt, ctx) => {
    const c = camAt(t);
    ctx.target.copy(c.tgt); ctx.camera.position.copy(c.pos); ctx.camera.lookAt(c.tgt);
    ctx.setFocus(c.focus.x, c.focus.y, c.focus.z);
    ctx.post.o.focusBand = 0.36; ctx.post.o.ramp = 0.34; ctx.post.o.maxBlur = 13;
    ctx.fitShadow(ctx.lights, c.tgt);
  });
  // 光線：臺南、高雄漸入黃昏的暖光
  H.onStep((t) => { const k = sm(timeAt(9.2 * SEG), timeAt(10.6 * SEG), t) * 0.75; if (k > 0.001) H.mixMood('day', 'golden', k); else if (t < 1) H.mixMood('day'); });

  // ---------------- 名牌（左上角，站牌式） ----------------
  const plate = document.getElementById('plate'), title = document.getElementById('title'), endcard = document.getElementById('endcard');
  let shown = -1;
  H.onStep((t) => {
    let i = -1; for (let k = 0; k < entries.length; k++) if (t >= entries[k]) i = k;
    if (i !== shown && i >= 0) {
      shown = i; const C = COUNTIES[i];
      plate.querySelector('.no').textContent = `${String(i + 1).padStart(2, '0')} / 11`;
      plate.querySelector('.name').textContent = C.name;
      plate.querySelector('.en').textContent = C.en;
      plate.querySelector('.marks').textContent = C.marks.join('・');
      plate.querySelector('.prev').textContent = i > 0 ? '◀ ' + COUNTIES[i - 1].name : '';
      plate.querySelector('.next').textContent = i < 10 ? COUNTIES[i + 1].name + ' ▶' : '終點';
    }
    if (i < 0) { plate.style.transform = 'translateX(-130%) rotate(-2deg)'; return; }
    const a = t - entries[i], next = i < 10 ? entries[i + 1] - entries[i] : 99;
    const inK = sm(0, 0.55, a), outK = sm(Math.min(5.6, next - 0.7), Math.min(6.2, next - 0.1), a);
    const x = -130 + 130 * inK - 130 * outK;
    plate.style.transform = `translateX(${x}%) rotate(${-2 + inK * 2 - outK * 2}deg)`;
    const ta = sm(0.2, 0.9, t) * (1 - sm(3.6, 4.3, t));
    title.style.opacity = ta; title.style.transform = `translate(-50%, ${(1 - sm(0.2, 0.9, t)) * -30}px)`;
    const ea = sm(86.2, 87.2, t);
    endcard.style.opacity = ea; endcard.style.transform = `translate(-50%, ${(1 - ea) * 24}px)`;
  });

  window.__film = { entries, riseTimes, headAt, timeAt, planeStart: H.__planeStart?.(), counties: COUNTIES, SEG, V, DURATION, FPS };
  return { train, entries };
}
