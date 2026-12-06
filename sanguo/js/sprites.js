// 棋盤三國：以 Canvas 程式繪製武將立牌與頭像（無外部美術素材）
const OUT = '#2a1d17';
const cache = new Map();

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
  else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

function path(ctx, fill, stroke = OUT, lw = 2.2) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function circle(ctx, x, y, r, fill, stroke, lw) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); path(ctx, fill, stroke, lw); }
function ellipse(ctx, x, y, rx, ry, fill, stroke, lw, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); path(ctx, fill, stroke, lw); }
function poly(ctx, pts, fill, stroke, lw) { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); path(ctx, fill, stroke, lw); }
function line(ctx, x1, y1, x2, y2, color, lw) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke(); }

// 頭部：所有尺寸以 r（頭半徑）為基準，面向右方
export function drawHead(ctx, cx, cy, r, L) {
  const s = r / 19;
  const hair = L.hair || '#1b1b1b';
  // 後髮
  ellipse(ctx, cx - 3 * s, cy - 2 * s, r * 1.0, r * 1.02, hair, OUT, 2.2 * s);
  // 臉
  circle(ctx, cx + 1 * s, cy + 1 * s, r * 0.92, L.skin, OUT, 2.2 * s);
  // 耳
  ellipse(ctx, cx - 9 * s, cy + 3 * s, 3.5 * s, 4.5 * s, shade(L.skin, -0.1), OUT, 1.6 * s);
  // 前額髮線
  ctx.beginPath();
  ctx.moveTo(cx - 15 * s, cy - 2 * s);
  ctx.quadraticCurveTo(cx - 4 * s, cy - 20 * s, cx + 17 * s, cy - 6 * s);
  ctx.quadraticCurveTo(cx + 4 * s, cy - 12 * s, cx - 15 * s, cy - 2 * s);
  path(ctx, hair, null);
  // 眼、眉
  const eyeY = cy + 1 * s;
  ellipse(ctx, cx + 5 * s, eyeY, 2.1 * s, 2.8 * s, '#1a1410', null);
  ellipse(ctx, cx + 13 * s, eyeY, 1.9 * s, 2.6 * s, '#1a1410', null);
  circle(ctx, cx + 5.6 * s, eyeY - 1 * s, 0.7 * s, '#fff', null);
  circle(ctx, cx + 13.5 * s, eyeY - 1 * s, 0.7 * s, '#fff', null);
  const browC = L.beard === 'whitelong' ? '#ddd' : '#1a1410';
  line(ctx, cx + 1.5 * s, eyeY - 5 * s, cx + 8 * s, eyeY - 6.5 * s, browC, 1.8 * s);
  line(ctx, cx + 11 * s, eyeY - 6 * s, cx + 16 * s, eyeY - 5 * s, browC, 1.8 * s);
  // 腮紅
  if (!L.beard || L.beard === 'none') { ellipse(ctx, cx + 3 * s, cy + 7 * s, 3 * s, 1.8 * s, 'rgba(230,110,110,.35)', null); }
  // 嘴
  line(ctx, cx + 9 * s, cy + 10 * s, cx + 13 * s, cy + 10 * s, '#6a2a22', 1.4 * s);

  // 鬍鬚
  const bc = L.beard === 'whitelong' ? '#f2f2f2' : '#15110e';
  if (L.beard === 'long' || L.beard === 'whitelong') {
    poly(ctx, [cx - 3 * s, cy + 6 * s, cx + 17 * s, cy + 6 * s, cx + 12 * s, cy + 34 * s, cx + 6 * s, cy + 40 * s, cx + 1 * s, cy + 30 * s], bc, OUT, 1.8 * s);
    line(ctx, cx + 6 * s, cy + 8 * s, cx + 17 * s, cy + 9 * s, bc, 2.6 * s);
  } else if (L.beard === 'bushy') {
    ctx.beginPath();
    ctx.moveTo(cx - 6 * s, cy + 2 * s);
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * 0.05 + (i / 8) * Math.PI * 0.9;
      const rr = (i % 2 ? 22 : 17) * s;
      ctx.lineTo(cx + 4 * s + Math.cos(a) * rr * 0.75, cy + 4 * s + Math.sin(a) * rr);
    }
    ctx.lineTo(cx + 18 * s, cy + 2 * s);
    path(ctx, bc, OUT, 1.8 * s);
    line(ctx, cx + 6 * s, cy + 8 * s, cx + 17 * s, cy + 8 * s, bc, 2.6 * s);
  } else if (L.beard === 'short') {
    poly(ctx, [cx + 6 * s, cy + 13 * s, cx + 14 * s, cy + 13 * s, cx + 10 * s, cy + 21 * s], bc, OUT, 1.4 * s);
    line(ctx, cx + 6 * s, cy + 7.5 * s, cx + 16 * s, cy + 8.5 * s, bc, 1.8 * s);
  } else if (L.beard === 'thin') {
    line(ctx, cx + 7 * s, cy + 7.5 * s, cx + 4 * s, cy + 12 * s, bc, 1.3 * s);
    line(ctx, cx + 14 * s, cy + 7.5 * s, cx + 17 * s, cy + 12 * s, bc, 1.3 * s);
    line(ctx, cx + 10 * s, cy + 14 * s, cx + 10 * s, cy + 22 * s, bc, 1.6 * s);
  }

  // 帽冠
  const hc = L.hatColor || '#222';
  switch (L.hat) {
    case 'crown':
      ellipse(ctx, cx - 1 * s, cy - 14 * s, 13 * s, 7 * s, '#1d1d1d', OUT, 2 * s);
      poly(ctx, [cx - 8 * s, cy - 18 * s, cx + 6 * s, cy - 18 * s, cx + 4 * s, cy - 30 * s, cx - 6 * s, cy - 30 * s], '#262626', OUT, 2 * s);
      line(ctx, cx - 8 * s, cy - 19 * s, cx + 6 * s, cy - 19 * s, L.trim, 2.4 * s);
      line(ctx, cx - 14 * s, cy - 30 * s, cx + 12 * s, cy - 31 * s, '#1d1d1d', 3 * s);
      circle(ctx, cx - 1 * s, cy - 24 * s, 2.2 * s, L.trim, OUT, 1 * s);
      break;
    case 'scarf':
      ctx.beginPath();
      ctx.moveTo(cx - 19 * s, cy - 1 * s);
      ctx.quadraticCurveTo(cx - 6 * s, cy - 30 * s, cx + 16 * s, cy - 12 * s);
      ctx.lineTo(cx + 14 * s, cy - 6 * s);
      ctx.quadraticCurveTo(cx - 2 * s, cy - 16 * s, cx - 15 * s, cy + 2 * s);
      ctx.closePath();
      path(ctx, hc, OUT, 2 * s);
      poly(ctx, [cx - 17 * s, cy - 2 * s, cx - 30 * s, cy + 10 * s, cx - 24 * s, cy + 14 * s], hc, OUT, 1.6 * s);
      break;
    case 'band':
      line(ctx, cx - 17 * s, cy - 8 * s, cx + 16 * s, cy - 9 * s, hc, 4 * s);
      poly(ctx, [cx - 17 * s, cy - 8 * s, cx - 27 * s, cy - 2 * s, cx - 25 * s, cy + 4 * s], hc, OUT, 1.4 * s);
      // 刺蝟頭
      for (let i = 0; i < 6; i++) line(ctx, cx - 12 * s + i * 5 * s, cy - 14 * s, cx - 15 * s + i * 6 * s, cy - 24 * s + (i % 2) * 3 * s, '#111', 3 * s);
      break;
    case 'helmet': {
      const hm = L.armor || '#888';
      ctx.beginPath();
      ctx.arc(cx, cy - 4 * s, 20 * s, Math.PI, 0);
      ctx.lineTo(cx + 20 * s, cy - 2 * s);
      ctx.lineTo(cx - 20 * s, cy - 2 * s);
      ctx.closePath();
      path(ctx, hm, OUT, 2 * s);
      line(ctx, cx - 21 * s, cy - 3 * s, cx + 21 * s, cy - 3 * s, L.trim || '#ccc', 3 * s);
      // 護頸
      poly(ctx, [cx - 20 * s, cy - 2 * s, cx - 24 * s, cy + 14 * s, cx - 12 * s, cy + 12 * s, cx - 12 * s, cy - 2 * s], shade(hm, -0.15), OUT, 1.8 * s);
      line(ctx, cx, cy - 24 * s, cx, cy - 30 * s, OUT, 2.2 * s);
      if (L.plume) {
        ctx.beginPath();
        ctx.moveTo(cx, cy - 30 * s);
        ctx.quadraticCurveTo(cx - 14 * s, cy - 40 * s, cx - 22 * s, cy - 22 * s);
        ctx.quadraticCurveTo(cx - 10 * s, cy - 30 * s, cx, cy - 30 * s);
        path(ctx, L.plume, OUT, 1.6 * s);
      }
      break;
    }
    case 'lunjin':
      poly(ctx, [cx - 15 * s, cy - 8 * s, cx + 13 * s, cy - 10 * s, cx + 10 * s, cy - 32 * s, cx - 10 * s, cy - 32 * s], hc, OUT, 2 * s);
      line(ctx, cx - 6 * s, cy - 30 * s, cx - 6 * s, cy - 10 * s, '#555', 1.4 * s);
      line(ctx, cx + 3 * s, cy - 31 * s, cx + 3 * s, cy - 10 * s, '#555', 1.4 * s);
      poly(ctx, [cx - 14 * s, cy - 10 * s, cx - 28 * s, cy + 6 * s, cx - 22 * s, cy + 8 * s], hc, OUT, 1.4 * s);
      break;
    case 'yellowscarf':
      ctx.beginPath();
      ctx.moveTo(cx - 20 * s, cy);
      ctx.quadraticCurveTo(cx - 4 * s, cy - 32 * s, cx + 18 * s, cy - 8 * s);
      ctx.lineTo(cx + 16 * s, cy - 3 * s);
      ctx.quadraticCurveTo(cx, cy - 14 * s, cx - 16 * s, cy + 3 * s);
      ctx.closePath();
      path(ctx, hc, OUT, 2 * s);
      circle(ctx, cx - 18 * s, cy - 4 * s, 4 * s, hc, OUT, 1.4 * s);
      poly(ctx, [cx - 19 * s, cy - 2 * s, cx - 30 * s, cy + 6 * s, cx - 22 * s, cy + 8 * s], hc, OUT, 1.4 * s);
      break;
    case 'bun':
      circle(ctx, cx - 6 * s, cy - 20 * s, 8 * s, L.hair || '#1a1a1a', OUT, 1.8 * s);
      line(ctx, cx - 18 * s, cy - 22 * s, cx + 6 * s, cy - 18 * s, L.trim, 2 * s);
      circle(ctx, cx + 6 * s, cy - 18 * s, 2.4 * s, '#e05a7a', OUT, 1 * s);
      break;
  }
}

function drawWeaponBack(ctx, L) {
  const w = L.weapon;
  if (w === 'spear' || w === 'snake') {
    line(ctx, 98, 150, 98, 18, OUT, 6.5);
    line(ctx, 98, 150, 98, 18, '#8a5a32', 3.6);
    if (w === 'spear') {
      poly(ctx, [98, 2, 104, 20, 98, 26, 92, 20], '#dfe3e8', OUT, 2);
      ctx.beginPath(); ctx.ellipse(98, 30, 6, 5, 0, 0, Math.PI * 2); path(ctx, '#c82e2e', OUT, 1.5);
    } else {
      ctx.beginPath(); ctx.moveTo(98, 26); ctx.bezierCurveTo(106, 18, 90, 12, 100, 0); ctx.bezierCurveTo(94, 12, 108, 16, 101, 26); ctx.closePath();
      path(ctx, '#dfe3e8', OUT, 2);
    }
  } else if (w === 'glaive') {
    line(ctx, 98, 150, 98, 22, OUT, 6.5);
    line(ctx, 98, 150, 98, 22, '#2f6b3a', 3.6);
    ctx.beginPath(); ctx.moveTo(96, 40); ctx.quadraticCurveTo(122, 30, 116, 0); ctx.quadraticCurveTo(108, 20, 96, 22); ctx.closePath();
    path(ctx, '#e6eaee', OUT, 2.2);
    line(ctx, 98, 40, 104, 44, '#c9a53a', 3);
  } else if (w === 'axe') {
    line(ctx, 98, 150, 98, 30, OUT, 6.5);
    line(ctx, 98, 150, 98, 30, '#6a4a2a', 3.6);
    ctx.beginPath(); ctx.moveTo(98, 34); ctx.quadraticCurveTo(124, 30, 120, 58); ctx.quadraticCurveTo(110, 50, 98, 54); ctx.closePath();
    path(ctx, '#cfd4d8', OUT, 2.2);
  }
}

function drawWeaponFront(ctx, L) {
  const w = L.weapon;
  if (w === 'sword' || w === 'twin') {
    line(ctx, 90, 100, 112, 66, OUT, 5.5); line(ctx, 90, 100, 112, 66, '#e3e7ec', 3);
    line(ctx, 86, 98, 94, 104, OUT, 4);
    if (w === 'twin') { line(ctx, 84, 104, 110, 84, OUT, 5.5); line(ctx, 84, 104, 110, 84, '#f0d070', 3); }
  } else if (w === 'bow') {
    ctx.beginPath(); ctx.arc(84, 92, 34, -Math.PI * 0.42, Math.PI * 0.42); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3.4; ctx.stroke();
    const a = Math.PI * 0.42;
    line(ctx, 84 + Math.cos(-a) * 34, 92 + Math.sin(-a) * 34, 84 + Math.cos(a) * 34, 92 + Math.sin(a) * 34, '#eee', 1.2);
  } else if (w === 'fan') {
    ctx.beginPath(); ctx.moveTo(92, 98);
    ctx.arc(92, 98, 22, -Math.PI * 0.85, -Math.PI * 0.25); ctx.closePath();
    path(ctx, '#f6f4ee', OUT, 2);
    for (let i = 0; i < 5; i++) { const a = -Math.PI * 0.85 + i * Math.PI * 0.15; line(ctx, 92, 98, 92 + Math.cos(a) * 20, 98 + Math.sin(a) * 20, '#c8c2b0', 1); }
  } else if (w === 'baby') {
    ellipse(ctx, 82, 100, 12, 9, '#f4e3a1', OUT, 2);
    circle(ctx, 88, 94, 6, '#f6d6b8', OUT, 1.6);
  }
}

function drawHorse(ctx, c) {
  const d = shade(c, -0.25);
  // 後腿
  for (const x of [38, 74]) { line(ctx, x, 116, x - 2, 150, OUT, 8); line(ctx, x, 116, x - 2, 150, d, 5); }
  // 尾
  ctx.beginPath(); ctx.moveTo(26, 104); ctx.quadraticCurveTo(8, 112, 14, 138); ctx.quadraticCurveTo(22, 120, 30, 112); ctx.closePath(); path(ctx, shade(c, -0.45), OUT, 2);
  // 身體
  ellipse(ctx, 58, 110, 34, 17, c, OUT, 2.4);
  // 前腿
  for (const x of [46, 82]) { line(ctx, x, 118, x + 2, 152, OUT, 8); line(ctx, x, 118, x + 2, 152, c, 5); }
  // 頸與頭
  poly(ctx, [78, 104, 92, 72, 104, 76, 94, 110], c, OUT, 2.4);
  ellipse(ctx, 106, 80, 13, 8, c, OUT, 2.4, 0.5);
  circle(ctx, 104, 76, 1.8, '#111', null);
  poly(ctx, [92, 70, 96, 62, 99, 72], c, OUT, 1.6);
  // 鬃
  ctx.beginPath(); ctx.moveTo(90, 70); ctx.quadraticCurveTo(82, 84, 78, 102); ctx.lineTo(84, 100); ctx.quadraticCurveTo(88, 84, 94, 72); ctx.closePath(); path(ctx, shade(c, -0.5), null);
  // 鞍布
  poly(ctx, [44, 96, 72, 96, 70, 118, 46, 118], '#b8312f', OUT, 2);
  line(ctx, 44, 117, 70, 117, '#e8c35a', 2.5);
}

// 全身立牌（面向右）
export function drawFigure(ctx, L) {
  const horse = !!L.horse;
  ctx.save();
  if (L.big) { ctx.translate(64, 156); ctx.scale(1.08, 1.08); ctx.translate(-64, -156); }
  if (horse) {
    ctx.translate(64, 156); ctx.scale(0.84, 0.84); ctx.translate(-64, -156);
    drawHorse(ctx, L.horse); ctx.translate(0, -40);
  }
  drawWeaponBack(ctx, L);
  const robe = L.robe, armor = L.armor;
  if (!horse) {
    // 腿
    line(ctx, 56, 116, 54, 146, OUT, 9); line(ctx, 56, 116, 54, 146, shade(robe, -0.45), 6);
    line(ctx, 72, 116, 74, 146, OUT, 9); line(ctx, 72, 116, 74, 146, shade(robe, -0.45), 6);
    ellipse(ctx, 52, 148, 7, 4, '#1b1512', OUT, 1.6);
    ellipse(ctx, 77, 148, 7, 4, '#1b1512', OUT, 1.6);
  } else {
    line(ctx, 66, 116, 70, 136, OUT, 9); line(ctx, 66, 116, 70, 136, shade(robe, -0.45), 6);
  }
  // 披風 / 背後長袍
  if (L.boss || L.cls === 'lord') poly(ctx, [48, 76, 30, 132, 58, 128], shade(L.trim || robe, -0.2), OUT, 2);
  // 後手臂
  line(ctx, 48, 82, 40, 108, OUT, 10); line(ctx, 48, 82, 40, 108, shade(robe, -0.15), 7);
  // 軀幹（長袍下擺）
  poly(ctx, [47, 74, 81, 74, 90, 128, 38, 128], robe, OUT, 2.4);
  line(ctx, 64, 76, 64, 128, shade(robe, -0.2), 1.6);
  line(ctx, 38, 127, 90, 127, L.trim || shade(robe, 0.3), 3);
  if (armor) {
    poly(ctx, [48, 76, 80, 76, 82, 102, 46, 102], armor, OUT, 2.2);
    for (let y = 82; y < 100; y += 5) line(ctx, 49, y, 79, y, shade(armor, -0.25), 1.2);
    circle(ctx, 64, 88, 5, L.trim || '#ccc', OUT, 1.4);
    ellipse(ctx, 46, 80, 9, 7, shade(armor, 0.15), OUT, 2);
  }
  // 衣襟
  poly(ctx, [56, 74, 64, 92, 72, 74], shade(L.trim || '#fff', 0.2), OUT, 1.6);
  // 腰帶
  ctx.fillStyle = L.trim || '#c9a53a'; ctx.fillRect(44, 100, 40, 6); ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.strokeRect(44, 100, 40, 6);
  // 頭
  drawHead(ctx, 64, 54, 19, L);
  // 前手臂
  if (armor) ellipse(ctx, 80, 80, 9, 7, shade(armor, 0.15), OUT, 2);
  line(ctx, 80, 82, 90, 100, OUT, 10); line(ctx, 80, 82, 90, 100, robe, 7);
  circle(ctx, 91, 101, 5, L.skin, OUT, 1.8);
  drawWeaponFront(ctx, L);
  ctx.restore();
}

export function figureCanvas(L, mirror = false) {
  const k = JSON.stringify(L) + mirror;
  if (cache.has(k)) return cache.get(k);
  const S = 2;
  const c = document.createElement('canvas');
  c.width = 128 * S; c.height = 160 * S;
  const ctx = c.getContext('2d');
  ctx.scale(S, S);
  if (mirror) { ctx.translate(128, 0); ctx.scale(-1, 1); }
  drawFigure(ctx, L);
  cache.set(k, c);
  return c;
}

export function portraitCanvas(L, team = 'player', size = 96) {
  const k = 'p' + JSON.stringify(L) + team + size;
  if (cache.has(k)) return cache.get(k);
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  const s = size / 96;
  ctx.scale(s, s);
  const g = ctx.createLinearGradient(0, 0, 0, 96);
  if (team === 'player') { g.addColorStop(0, '#e8f3d8'); g.addColorStop(1, '#7fae6a'); }
  else { g.addColorStop(0, '#f6dcd2'); g.addColorStop(1, '#b8574a'); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, 96, 96);
  // 肩膀
  ctx.beginPath(); ctx.moveTo(10, 100); ctx.quadraticCurveTo(14, 70, 48, 68); ctx.quadraticCurveTo(82, 70, 86, 100); ctx.closePath();
  path(ctx, L.armor || L.robe, OUT, 2.4);
  poly(ctx, [38, 68, 48, 86, 58, 68], shade(L.trim || '#fff', 0.2), OUT, 1.8);
  drawHead(ctx, 44, 48, 27, L);
  cache.set(k, c);
  return c;
}

export function portraitURL(L, team, size = 96) { return portraitCanvas(L, team, size).toDataURL(); }
