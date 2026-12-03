// 等角渲染：地塊 → 由遠到近排序的物件（建築切成 16px 直條）→ 天氣 → 晝夜
import * as D from './data.js';
import { obj, fenceSprite, charFrame, animalFrame, icon } from './sprites.js';
import { G, dateInfo, objAt, cropAt, cropStage, ground, idx, inMap, animalVariant, buildingAt, areaTiles, tileAction, canPlace, toolTier } from './game.js';

const N = D.N;
export const R = { cv: null, ctx: null, zoom: 2, W: 0, H: 0, camX: 0, camY: 0, hover: null, picks: [], floats: [], shakes: new Map(), t: 0, ui: {} };

export function initRender(canvas) {
  R.cv = canvas;
  R.ctx = canvas.getContext('2d');
  resize();
  addEventListener('resize', resize);
}
export function resize() {
  const z = R.zoom;
  R.W = Math.ceil(innerWidth / z);
  R.H = Math.ceil(innerHeight / z);
  R.cv.width = R.W;
  R.cv.height = R.H;
  R.cv.style.width = R.W * z + 'px';
  R.cv.style.height = R.H * z + 'px';
  R.ctx.imageSmoothingEnabled = false;
}
export function setZoom(z) { R.zoom = Math.max(1, Math.min(5, z)); resize(); }

export const W2S = (fx, fy) => [Math.round((fx - fy) * 16 - R.camX + R.W / 2), Math.round((fx + fy) * 8 - R.camY + R.H / 2)];
export function S2W(sx, sy) {
  const wx = sx + R.camX - R.W / 2, wy = sy + R.camY - R.H / 2;
  return [(wx / 16 + wy / 8) / 2, (wy / 8 - wx / 16) / 2];
}
export function screenToTile(clientX, clientY) {
  const [fx, fy] = S2W(clientX / R.zoom, clientY / R.zoom);
  return [Math.floor(fx), Math.floor(fy), fx, fy];
}

// ---------------------------------------------------------------- 小圖示（頭上的狀態）
const mini = {};
function miniIcon(kind) {
  if (mini[kind]) return mini[kind];
  const pats = {
    heart: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
    sick: ['..#..', '.###.', '#####', '#####', '.###.'],
    bang: ['##', '##', '##', '..', '##'],
    zz: ['####', '..#.', '.#..', '####'],
    hungry: ['#...#', '#.#.#', '#####', '.###.'],
  };
  const col = { heart: '#ff7aa8', sick: '#86c45a', bang: '#ffde4a', zz: '#dde3ef', hungry: '#e0bf62' }[kind];
  const p = pats[kind];
  const c = document.createElement('canvas');
  c.width = p[0].length + 2; c.height = p.length + 2;
  const x = c.getContext('2d');
  x.fillStyle = '#3b2723';
  for (let j = 0; j < p.length; j++) for (let i = 0; i < p[0].length; i++) if (p[j][i] === '#') x.fillRect(i, j, 3, 3);
  x.fillStyle = col;
  for (let j = 0; j < p.length; j++) for (let i = 0; i < p[0].length; i++) if (p[j][i] === '#') x.fillRect(i + 1, j + 1, 1, 1);
  mini[kind] = c;
  return c;
}

// ---------------------------------------------------------------- 建築直條
const stripCache = new Map();
function strips(b, spr) {
  const k = b.id + ':' + b.x + ',' + b.y + ':' + spr.w;
  let s = stripCache.get(k);
  if (s) return s;
  s = [];
  const kmin = b.x - (b.y + b.h), kmax = b.x + b.w - b.y;
  // 精靈圖左邊緣在世界座標的 x
  const left = (b.x - b.y) * 16 - spr.ax;
  for (let kk = kmin - 1; kk <= kmax; kk++) {
    let depth = null;
    for (let ty = b.y; ty < b.y + b.h; ty++) for (let tx = b.x; tx < b.x + b.w; tx++) {
      if (tx - ty === kk || tx - ty === kk + 1) depth = Math.max(depth ?? -1, tx + ty + 1);
    }
    if (depth === null) continue;
    const wx0 = kk * 16;
    let sx0 = wx0 - left, sx1 = sx0 + 16;
    sx0 = Math.max(0, sx0); sx1 = Math.min(spr.w, sx1);
    if (sx1 > sx0) s.push({ sx: sx0, w: sx1 - sx0, depth });
  }
  // 最左、最右露出的邊
  if (s.length) {
    const first = s[0], last = s[s.length - 1];
    if (first.sx > 0) { first.w += first.sx; first.sx = 0; }
    if (last.sx + last.w < spr.w) last.w = spr.w - last.sx;
  }
  stripCache.set(k, s);
  return s;
}

function siteSprite(b, season) {
  const n = Math.max(b.w, b.h);
  const frac = 1 - b.days / (b.total || D.BUILD_DAYS);
  if (frac < 0.3) return [obj('found' + n, season)];
  if (frac < 0.65) return [obj('found' + n, season), obj('frame' + n, season), obj('scaffold' + n, season)];
  return [obj(b.kind, season), obj('scaffold' + n, season)];
}

// ---------------------------------------------------------------- 畫一格
export function draw(dt) {
  const st = G.st;
  if (!st) return;
  R.t += dt;
  const ctx = R.ctx;
  const p = G.player;
  const [pwx, pwy] = [(p.fx - p.fy) * 16, (p.fx + p.fy) * 8];
  const tx = pwx, ty = pwy - 10;
  R.camX += (tx - R.camX) * Math.min(1, dt * 8);
  R.camY += (ty - R.camY) * Math.min(1, dt * 8);
  R.camX = Math.round(R.camX); R.camY = Math.round(R.camY);
  const di = dateInfo();
  const s = di.season;
  ctx.fillStyle = ['#3f6a3a', '#2f5a30', '#5a4a2a', '#9aa4b8'][s];
  ctx.fillRect(0, 0, R.W, R.H);
  const wf = Math.floor(R.t * 1.5) % 2;
  // 地塊
  const onScreen = (sx, sy, m = 40) => sx > -m && sx < R.W + m && sy > -m - 60 && sy < R.H + m;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const [sx, sy] = W2S(x, y);
    if (!onScreen(sx, sy)) continue;
    const g = st.ground[y * N + x];
    let name;
    if (g === 0) name = 'grass' + ((x * 7 + y * 13) % 4);
    else if (g === 1) name = st.wet[y * N + x] ? 'soilwet' : 'soil';
    else if (g === 3) name = 'path' + ((x + y) % 2);
    else name = 'water' + ((wf + x + y) % 2);
    const o = obj(name, s);
    ctx.drawImage(o.cv, sx - 16, sy);
    if (g === 4) {
      for (const [e, dx, dy] of [['ne', 0, -1], ['nw', -1, 0], ['se', 1, 0], ['sw', 0, 1]]) {
        const xx = x + dx, yy = y + dy;
        if (inMap(xx, yy) && st.ground[yy * N + xx] !== 4) ctx.drawImage(obj('shore_' + e, s).cv, sx - 16, sy);
      }
    }
  }
  drawGroundOverlays(ctx, s);
  // 物件
  const list = [];
  const add = (depth, cv, x, y, extra) => list.push({ depth, cv, x, y, ...extra });
  for (const [k, o] of Object.entries(st.objs)) {
    const c = k.indexOf(',');
    const x = +k.slice(0, c), y = +k.slice(c + 1);
    const [sx, sy] = W2S(x + .5, y + .5);
    if (!onScreen(sx, sy, 60)) continue;
    let spr;
    const v = (x * 5 + y * 3) % 2;
    switch (o.k) {
      case 'tree': case 'edge': spr = obj('tree_' + o.t, s); break;
      case 'weed': spr = obj('weed' + (o.v ?? v), s); break;
      case 'stone': spr = obj('stone' + (o.v ?? v), s); break;
      case 'fence': {
        let m = 0;
        const f = (xx, yy) => { const q = objAt(xx, yy); return q && (q.k === 'fence' || q.k === 'gate'); };
        if (f(x + 1, y)) m |= 1; if (f(x - 1, y)) m |= 2; if (f(x, y + 1)) m |= 4; if (f(x, y - 1)) m |= 8;
        spr = fenceSprite(m, s); break;
      }
      case 'gate': {
        const f = (xx, yy) => { const q = objAt(xx, yy); return q && q.k === 'fence'; };
        spr = obj(f(x, y - 1) || f(x, y + 1) ? 'gate_y' : 'gate_x', s); break;
      }
      case 'egg': spr = obj('egg', s); break;
      case 'truffle': spr = obj('truffle', s); break;
      default: spr = obj(o.k, s);
    }
    if (!spr) continue;
    let sh = 0;
    const shk = R.shakes.get(k);
    if (shk && shk > R.t) sh = Math.round(Math.sin(R.t * 60));
    add(x + y + 1, spr.cv, sx - spr.ax + sh, sy - spr.ay, { pick: { kind: 'obj', x, y } });
  }
  for (const [k, c] of Object.entries(st.crops)) {
    const i = k.indexOf(',');
    const x = +k.slice(0, i), y = +k.slice(i + 1);
    const [sx, sy] = W2S(x + .5, y + .5);
    if (!onScreen(sx, sy)) continue;
    const stg = cropStage(c);
    const spr = obj(stg < 0 ? 'crop_dead' : 'crop_' + c.c + '_' + stg, s);
    add(x + y + 0.98, spr.cv, sx - spr.ax, sy - spr.ay, { pick: { kind: 'crop', x, y } });
  }
  for (const b of st.buildings) {
    const [sx, sy] = W2S(b.x, b.y);
    if (!onScreen(sx, sy, 140)) continue;
    const sprs = b.done ? [obj(b.kind, s)] : siteSprite(b, s);
    for (const [i, spr] of sprs.entries()) {
      for (const strip of strips(b, spr)) {
        add(strip.depth + i * 0.001, spr.cv, sx - spr.ax + strip.sx, sy - spr.ay, { sx: strip.sx, sw: strip.w, sh: spr.h, pick: { kind: 'building', b } });
      }
    }
    if (b.kind === 'sprinkler' && b.done && st.time < 7 * 60 + 30 && st.weather !== 'snow' && s !== 3) {
      const [cx, cy] = W2S(b.x + .5, b.y + .5);
      R.ui.spray = R.ui.spray || [];
      for (let i = 0; i < 6; i++) {
        const a = R.t * 3 + i;
        R.floatsTmp = true;
        add(b.x + b.y + 2, null, cx + Math.round(Math.cos(a) * (6 + (R.t * 20 + i * 5) % 14)), cy - 12 + Math.round(((R.t * 20 + i * 7) % 12)), { dot: '#8fd2ec' });
      }
    }
  }
  // 動物
  for (const a of st.animals) {
    const [sx, sy] = W2S(a.fx, a.fy);
    if (!onScreen(sx, sy)) continue;
    const spr = animalFrame(a.sp, animalVariant(a), a._action || 'stand', a._frame || 0, a.dir, a.sick ? 'sick' : null);
    add(a.fx + a.fy, spr.cv, sx - spr.ax, sy - spr.ay, { pick: { kind: 'animal', a }, status: animalStatus(a), top: sy - spr.ay });
  }
  // 人
  const person = (e, look, tag) => {
    const [sx, sy] = W2S(e.fx, e.fy);
    if (!onScreen(sx, sy)) return;
    const spr = charFrame(look, e.dir, e.action || 'stand', e.frame || 0);
    add(e.fx + e.fy + 0.01, spr.cv, sx - spr.ax, sy - spr.ay, { swing: e.swing, ex: sx, ey: sy, dir: e.dir, pick: tag ? { kind: 'worker', w: tag } : null });
  };
  for (const w of st.workers) if (w._on) person(w, w.look, w);
  for (const b of G.builders) person(b, b.look);
  person(p, st.look);
  list.sort((a, b) => a.depth - b.depth);
  R.picks = [];
  for (const d of list) {
    if (d.dot) { ctx.fillStyle = d.dot; ctx.fillRect(d.x, d.y, 1, 2); continue; }
    if (d.sw !== undefined) ctx.drawImage(d.cv, d.sx, 0, d.sw, d.sh, d.x, d.y, d.sw, d.sh);
    else ctx.drawImage(d.cv, d.x, d.y);
    if (d.pick) R.picks.push(d);
    if (d.swing) drawSwing(ctx, d);
  }
  // 頭上狀態
  for (const d of list) {
    if (!d.status) continue;
    const ic = miniIcon(d.status);
    const bob = Math.round(Math.sin(R.t * 4) * 1);
    ctx.drawImage(ic, d.x + Math.round(d.cv.width / 2 - ic.width / 2), d.top - ic.height - 2 + bob);
  }
  drawWeather(ctx, s);
  drawNight(ctx);
  drawFloats(ctx, dt);
}

function animalStatus(a) {
  const st = G.st;
  if (st.time >= 20 * 60) return 'zz';
  if (a.sick) return 'sick';
  if (a.hunger > 0) return 'hungry';
  if (a.preg) return 'heart';
  if (a.prod && !a.baby && (a.sp === 'cow' || a.sp === 'sheep')) return 'bang';
  return null;
}

function drawSwing(ctx, d) {
  const ic = d.swing.tool ? icon('tool_' + d.swing.tool + '_' + toolTier(d.swing.tool)) : null;
  if (!ic) return;
  const right = [1, 2, 3, 4].includes(d.dir) ? 1 : -1;
  const ang = (1 - Math.max(0, d.swing.t) / .3) * 1.6 * right;
  ctx.save();
  ctx.translate(d.ex + right * 6, d.ey - 12);
  ctx.rotate(ang - .4 * right);
  if (right < 0) ctx.scale(-1, 1);
  ctx.drawImage(ic, -4, -14);
  ctx.restore();
}

// 地上的提示：滑鼠所在格、工具範圍、建造預覽
function drawGroundOverlays(ctx, s) {
  const h = R.hover;
  if (!h || !G.st) return;
  const ui = R.ui;
  const dia = (x, y, name) => { const [sx, sy] = W2S(x, y); ctx.drawImage(obj(name).cv, sx - 16, sy); };
  if (ui.build) {
    const b = ui.build;
    const bd = D.BUILDINGS[b.kind];
    const w = bd ? bd.w : 1, hh = bd ? bd.h : 1;
    const ok = b.kind === 'remove' ? true : canPlace(b.kind, h.x, h.y, b.moving || null);
    for (let y = h.y; y < h.y + hh; y++) for (let x = h.x; x < h.x + w; x++) if (inMap(x, y)) dia(x, y, ok ? 'cursor_ok' : 'cursor_bad');
    if (b.kind === 'sprinkler') for (let y = h.y - 2; y <= h.y + 2; y++) for (let x = h.x - 2; x <= h.x + 2; x++) if (inMap(x, y) && (x !== h.x || y !== h.y)) dia(x, y, 'cursor');
    if (b.drag) for (const [x, y] of b.drag) dia(x, y, 'cursor_ok');
    return;
  }
  const tool = D.TOOLS[G.st.tool].id;
  const p = G.player;
  if (ui.target === 'tile') {
    const tiles = areaTiles(tool, h.x, h.y, p.fx, p.fy);
    for (const [x, y] of tiles) dia(x, y, tileAction(tool, x, y) ? 'cursor_ok' : 'cursor');
  } else if (inMap(h.x, h.y)) dia(h.x, h.y, 'cursor');
  if (ui.drag) for (const [x, y] of ui.drag) dia(x, y, 'cursor_ok');
}

// ---------------------------------------------------------------- 天氣、晝夜
const drops = Array.from({ length: 140 }, () => [Math.random(), Math.random(), Math.random()]);
function drawWeather(ctx, s) {
  const w = G.st.weather;
  if (w === 'rain') {
    ctx.fillStyle = '#b8e0f0';
    for (const d of drops) {
      const x = ((d[0] * R.W + R.t * 60 * (0.6 + d[2])) % R.W);
      const y = ((d[1] * R.H + R.t * 260 * (0.7 + d[2])) % R.H);
      ctx.fillRect(Math.round(x), Math.round(y), 1, 4);
    }
  } else if (w === 'snow') {
    ctx.fillStyle = '#ffffff';
    for (const d of drops) {
      const x = ((d[0] * R.W + Math.sin(R.t + d[2] * 6) * 8 + R.t * 8) % R.W + R.W) % R.W;
      const y = ((d[1] * R.H + R.t * 30 * (0.6 + d[2])) % R.H);
      ctx.fillRect(Math.round(x), Math.round(y), d[2] > .7 ? 2 : 1, d[2] > .7 ? 2 : 1);
    }
  } else if (s === 0) {
    ctx.fillStyle = '#f2b8c6';
    for (const d of drops.slice(0, 18)) {
      const x = ((d[0] * R.W + R.t * 20 + Math.sin(R.t * 2 + d[2] * 9) * 10) % R.W + R.W) % R.W;
      const y = ((d[1] * R.H + R.t * 16 * (0.6 + d[2])) % R.H);
      ctx.fillRect(Math.round(x), Math.round(y), 2, 1);
    }
  } else if (s === 2) {
    const cols = ['#f0a24a', '#d9663a', '#f4cd56'];
    for (const [i, d] of drops.slice(0, 14).entries()) {
      ctx.fillStyle = cols[i % 3];
      const x = ((d[0] * R.W + R.t * 14 + Math.sin(R.t * 1.5 + d[2] * 9) * 12) % R.W + R.W) % R.W;
      const y = ((d[1] * R.H + R.t * 12 * (0.6 + d[2])) % R.H);
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
  }
}
function nightAlpha(t) {
  if (t < 17 * 60) return 0;
  if (t < 20 * 60) return (t - 17 * 60) / 180 * 0.45;
  return 0.45 + Math.min(1, (t - 20 * 60) / 240) * 0.15;
}
function drawNight(ctx) {
  const st = G.st;
  const a = nightAlpha(st.time);
  const morning = st.time < 7 * 60 ? (7 * 60 - st.time) / 60 * 0.18 : 0;
  if (morning > 0) {
    ctx.globalAlpha = morning;
    ctx.fillStyle = '#ffb070';
    ctx.fillRect(0, 0, R.W, R.H);
    ctx.globalAlpha = 1;
  }
  if (st.weather === 'rain' || st.weather === 'snow') {
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = '#2b3a5a';
    ctx.fillRect(0, 0, R.W, R.H);
    ctx.globalAlpha = 1;
  }
  if (a <= 0) return;
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = 1;
  const t = Math.min(1, a / 0.6);
  const r = Math.round(255 - t * 170), g = Math.round(255 - t * 150), b = Math.round(255 - t * 80);
  ctx.fillStyle = `rgb(${r},${g},${b})`;
  ctx.fillRect(0, 0, R.W, R.H);
  ctx.globalCompositeOperation = 'source-over';
  // 農舍窗戶的燈
  if (a > 0.2) {
    const fh = G.st.buildings.find(b2 => b2.kind === 'farmhouse');
    if (fh) {
      ctx.fillStyle = '#ffe27a';
      for (const [wx, wz] of [[.8, 16], [3.2, 16]]) {
        const [sx, sy] = W2S(fh.x + wx, fh.y + 4);
        ctx.fillRect(sx - 4, sy - wz - 3, 7, 5);
      }
    }
  }
}

// ---------------------------------------------------------------- 飄字
export function floatText(fx, fy, text, iconName) {
  R.floats.push({ fx, fy, text, icon: iconName, t: 0 });
}
function drawFloats(ctx, dt) {
  ctx.font = '12px "Fusion Pixel 12px Proportional Traditional Chinese", monospace';
  ctx.textBaseline = 'top';
  R.floats = R.floats.filter(f => (f.t += dt) < 1.4);
  for (const f of R.floats) {
    const [sx, sy] = W2S(f.fx, f.fy);
    const y = Math.round(sy - 30 - f.t * 16);
    let x = sx - 10;
    if (f.icon) { const ic = icon(f.icon); if (ic) { ctx.drawImage(ic, x - 14, y - 2); } }
    ctx.fillStyle = '#3b2723';
    ctx.fillText(f.text, x + 1, y + 1);
    ctx.fillStyle = '#fff6e0';
    ctx.fillText(f.text, x, y);
  }
}

// ---------------------------------------------------------------- 點選
const alphaCache = new WeakMap();
function alphaAt(cv, x, y) {
  let a = alphaCache.get(cv);
  if (!a) {
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    a = new Uint8Array(cv.width * cv.height);
    for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
    alphaCache.set(cv, a);
  }
  if (x < 0 || y < 0 || x >= cv.width || y >= cv.height) return 0;
  return a[y * cv.width + x];
}
export function pickAt(clientX, clientY) {
  const sx = Math.floor(clientX / R.zoom), sy = Math.floor(clientY / R.zoom);
  for (let i = R.picks.length - 1; i >= 0; i--) {
    const d = R.picks[i];
    const w = d.sw ?? d.cv.width, h = d.sh ?? d.cv.height;
    if (sx < d.x || sy < d.y || sx >= d.x + w || sy >= d.y + h) continue;
    const lx = sx - d.x + (d.sx || 0), ly = sy - d.y;
    if (alphaAt(d.cv, lx, ly)) {
      // 小東西（作物、雜草）只在本身那格才算
      if (d.pick.kind === 'crop') continue;
      if (d.pick.kind === 'obj') {
        const o = objAt(d.pick.x, d.pick.y);
        if (o && (o.k === 'weed' || o.k === 'fence' || o.k === 'gate')) continue;
      }
      return d.pick;
    }
  }
  return null;
}
export function shake(x, y) { R.shakes.set(x + ',' + y, R.t + .2); }
