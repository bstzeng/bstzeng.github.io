// 等角渲染：地塊 → 由遠到近排序的物件（建築切成 16px 直條）→ 天氣 → 晝夜
import * as D from './data.js';
import { obj, fenceSprite, charFrame, animalFrame, icon, data as spriteData, decode, lookKey } from './sprites.js';
import { home, homeWalkable, PILLOW, DOOR_TILE } from './home.js';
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
    crown: ['#.#.#', '#####', '#####'],
    hungry: ['#...#', '#.#.#', '#####', '.###.'],
  };
  const col = { heart: '#ff7aa8', sick: '#86c45a', bang: '#ffde4a', zz: '#dde3ef', hungry: '#e0bf62', crown: '#ffe27a' }[kind];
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
  if (p.scene === 'home') { drawHome(dt); return; }
  const [pwx, pwy] = [(p.fx - p.fy) * 16, (p.fx + p.fy) * 8];
  const tx = pwx, ty = pwy - 10;
  if (R._scene !== 'farm') { R.camX = tx; R.camY = ty; R._scene = 'farm'; }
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
    // 優質產品：一閃一閃的金色光點
    if (o.q && Math.floor(R.t * 3 + x) % 3 === 0) add(x + y + 1.001, null, sx + 2, sy - spr.ay - 2, { dot: '#ffe27a' });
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
  // 寵物
  const pet = st.pet;
  if (pet && pet.scene === 'farm') {
    const [sx, sy] = W2S(pet.fx, pet.fy);
    const spr = animalFrame(pet.sp, 'adult', pet._action || 'stand', pet._frame || 0, pet.dir);
    add(pet.fx + pet.fy, spr.cv, sx - spr.ax, sy - spr.ay, { pick: { kind: 'pet' }, status: pet.petted ? null : 'heart', top: sy - spr.ay });
  }
  // 釣魚的浮標
  if (R.ui.bobber) {
    const bb = R.ui.bobber;
    const [bx, by] = W2S(bb.x + .5, bb.y + .5);
    const dip = bb.bite ? (Math.floor(R.t * 10) % 2) * 2 : Math.round(Math.sin(R.t * 3));
    add(bb.x + bb.y + 1.5, null, bx, by - 3 + dip, { dot: '#e84a4a' });
    add(bb.x + bb.y + 1.5, null, bx, by - 1 + dip, { dot: '#ffffff' });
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
    if (d.dot) { ctx.fillStyle = d.dot; ctx.fillRect(d.x, d.y, d.dot === '#ffe27a' || d.dot === '#e84a4a' || d.dot === '#ffffff' ? 2 : 1, 2); continue; }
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
  if ((a.love || 0) >= D.LOVE_MAX) return 'crown';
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

// ---------------------------------------------------------------- 屋裡
function quadPath(ctx, pts) {
  ctx.beginPath();
  pts.forEach(([x, y, z], i) => { const [sx, sy] = W2S(x, y); i ? ctx.lineTo(sx, sy - z) : ctx.moveTo(sx, sy - z); });
  ctx.closePath();
}
function drawHome(dt) {
  const st = G.st;
  const ctx = R.ctx;
  const p = G.player;
  const H = home();
  const n = H.n;
  // 鏡頭：房間放得下就固定在中間，放不下才跟著人走
  const fits = R.W >= 300 && R.H >= 200;
  const cx = fits ? n / 2 : p.fx, cy = fits ? n / 2 : p.fy;
  const tx = (cx - cy) * 16, ty = (cx + cy) * 8 - (fits ? 18 : 10);
  if (R._scene !== 'home') { R.camX = tx; R.camY = ty; R._scene = 'home'; }
  R.camX += (tx - R.camX) * Math.min(1, dt * 8);
  R.camY += (ty - R.camY) * Math.min(1, dt * 8);
  R.camX = Math.round(R.camX); R.camY = Math.round(R.camY);
  const s = dateInfo().season;
  ctx.fillStyle = '#2a1d18';
  ctx.fillRect(0, 0, R.W, R.H);
  const [ox, oy] = W2S(0, 0);
  const room = obj('home_room', s);
  ctx.drawImage(room.cv, ox - room.ax, oy - room.ay);
  const day = st.time >= 7 * 60 && st.time < 17 * 60;
  const sunny = st.weather === 'sun' && !st.typhoonDay;
  if (day && sunny) { const sp = obj('home_sun'); ctx.drawImage(sp.cv, ox - sp.ax, oy - sp.ay); }
  // 窗外：晚上變暗、下雨下雪
  drawWindows(ctx, H);
  // 地板上的游標
  const hv = R.hover;
  if (hv && !p.inBed && homeWalkable(hv.x, hv.y) && !(hv.x === DOOR_TILE[0] && hv.y === DOOR_TILE[1])) {
    const [sx, sy] = W2S(hv.x, hv.y);
    ctx.drawImage(obj('cursor').cv, sx - 16, sy);
  }
  const list = [];
  const add = (depth, cv, x, y, extra) => list.push({ depth, cv, x, y, ...extra });
  for (const f of H.furniture) {
    const spr = obj(f.spr);
    const b = { id: 'home_' + f.id, x: f.x, y: f.y, w: f.w, h: f.h };
    const [sx, sy] = W2S(f.x, f.y);
    const layers = [spr];
    if (f.id === 'fireplace') layers.push(obj('home_fire' + (Math.floor(R.t * 5) % 2)));
    if (f.id === 'bed') layers.push(null, obj('home_blanket'));
    layers.forEach((L, i) => {
      if (!L) {
        // 睡覺時：頭放在枕頭上（棉被蓋在上面）
        if (!p.inBed) return;
        const head = sleepingHead(st.look);
        const [hx, hy] = W2S(PILLOW[0], PILLOW[1]);
        add(f.x + f.w - 1 + f.y + f.h + i * .001, head.cv, hx - head.ax - 3, hy - 13 - 13, { sx: 0, sw: head.w, sh: 13, head: true });
        return;
      }
      if (i === 2) {
        // 棉被整張一起畫，才蓋得住枕頭上的頭
        add(f.x + f.w - 1 + f.y + f.h + .002, L.cv, sx - L.ax, sy - L.ay, { pick: { kind: 'furn', f } });
        return;
      }
      for (const strip of strips(b, L)) add(strip.depth + i * .001, L.cv, sx - L.ax + strip.sx, sy - L.ay, { sx: strip.sx, sw: strip.w, sh: L.h, pick: { kind: 'furn', f } });
    });
  }
  const pet = st.pet;
  if (pet && pet.scene === 'home') {
    const [sx, sy] = W2S(pet.fx, pet.fy);
    const spr = animalFrame(pet.sp, 'adult', pet._action || 'stand', pet._frame || 0, pet.dir);
    add(pet.fx + pet.fy, spr.cv, sx - spr.ax, sy - spr.ay, { pick: { kind: 'pet' } });
  }
  if (!p.inBed) {
    const [sx, sy] = W2S(p.fx, p.fy);
    const spr = charFrame(st.look, p.dir, p.action || 'stand', p.frame || 0);
    add(p.fx + p.fy + .01, spr.cv, sx - spr.ax, sy - spr.ay, {});
  }
  list.sort((a, b) => a.depth - b.depth);
  R.picks = [];
  for (const d of list) {
    if (d.head) ctx.drawImage(d.cv, 0, 0, d.sw, d.sh, d.x, d.y, d.sw, d.sh);
    else if (d.sw !== undefined) ctx.drawImage(d.cv, d.sx, 0, d.sw, d.sh, d.x, d.y, d.sw, d.sh);
    else ctx.drawImage(d.cv, d.x, d.y);
    if (d.pick) R.picks.push(d);
  }
  const front = obj('home_front');
  ctx.drawImage(front.cv, ox - front.ax, oy - front.ay);
  if (p.inBed) {
    const ic = miniIcon('zz');
    const [hx, hy] = W2S(PILLOW[0], PILLOW[1]);
    ctx.drawImage(ic, hx + 6, hy - 34 + Math.round(Math.sin(R.t * 3) * 2));
  }
  drawHomeLight(ctx, H);
  drawFloats(ctx, dt);
}

// 睡著的臉：把眼睛換成閉起來的一條線
let headCache = { key: null, c: null };
function sleepingHead(look) {
  const k = lookKey(look);
  if (headCache.key === k) return headCache.c;
  const base = charFrame({ ...look, acc: 0 }, 4, 'stand', 0);
  const ch = spriteData().char;
  const cv = document.createElement('canvas');
  cv.width = base.w; cv.height = base.h;
  const x = cv.getContext('2d');
  x.drawImage(base.cv, 0, 0);
  const eyes = decode(ch.frames['1']['4'].stand[0].eyes, ch.w, ch.h);
  const skin = ch.pal.skins[look.skin];
  const pupils = [];
  for (let i = 0; i < eyes.length; i++) if (eyes[i] === 1) pupils.push([i % ch.w, Math.floor(i / ch.w)]);
  x.fillStyle = skin[0];
  for (const [px, py] of pupils) x.fillRect(px, py, 1, 1);
  const low = new Map();
  for (const [px, py] of pupils) low.set(px, Math.max(low.get(px) ?? -1, py));
  x.fillStyle = ch.pal.outline;
  for (const [px, py] of low) x.fillRect(px, py, 1, 1);
  headCache = { key: k, c: { cv, ax: base.ax, ay: base.ay, w: base.w, h: base.h } };
  return headCache.c;
}

// 窗戶玻璃的位置：右後牆 (y=0) 和左後牆 (x=0)
function windowQuads(H) {
  const [xa, xb, za, zb] = H.winR, [ya, yb, wa, wb] = H.winL;
  return [
    [[xa, 0, za], [xb, 0, za], [xb, 0, zb], [xa, 0, zb]],
    [[0, ya, wa], [0, yb, wa], [0, yb, wb], [0, ya, wb]],
  ];
}
function drawWindows(ctx, H) {
  const st = G.st;
  const t = st.time;
  const dark = t >= 20 * 60 ? .85 : t >= 17 * 60 ? (t - 17 * 60) / 180 * .85 : t < 6.5 * 60 ? .5 : 0;
  const quads = windowQuads(H);
  ctx.save();
  for (const q of quads) {
    quadPath(ctx, q);
    ctx.clip();
    if (st.typhoonDay || st.weather === 'rain' || st.weather === 'snow') {
      ctx.globalAlpha = st.typhoonDay ? .55 : .3;
      ctx.fillStyle = '#3a4a6a';
      ctx.fillRect(0, 0, R.W, R.H);
      ctx.globalAlpha = 1;
      ctx.fillStyle = st.weather === 'snow' ? '#ffffff' : '#d7eef8';
      const fast = st.typhoonDay ? 3 : 1;
      for (let i = 0; i < 24; i++) {
        const [sx, sy] = W2S(q[0][0], q[0][1]);
        const x = sx - 30 + ((i * 37 + R.t * 9 * fast * (st.weather === 'snow' ? .3 : 1)) % 60);
        const y = sy - q[2][2] + ((i * 23 + R.t * (st.weather === 'snow' ? 8 : 60) * fast) % 22);
        ctx.fillRect(Math.round(x), Math.round(y), 1, st.weather === 'snow' ? 1 : 3);
      }
    }
    if (dark > 0) {
      ctx.globalAlpha = dark;
      ctx.fillStyle = '#1c2340';
      ctx.fillRect(0, 0, R.W, R.H);
      ctx.globalAlpha = 1;
      if (dark > .6) {
        ctx.fillStyle = '#fff6e0';
        const [sx, sy] = W2S(q[0][0], q[0][1]);
        for (let i = 0; i < 5; i++) ctx.fillRect(sx - 20 + (i * 13) % 34, sy - q[2][2] + 2 + (i * 7) % 9, 1, 1);
      }
    }
    ctx.restore();
    ctx.save();
  }
  ctx.restore();
}

// 屋裡的光：傍晚以後整體偏暖偏暗，壁爐和檯燈周圍亮一圈
function drawHomeLight(ctx, H) {
  const st = G.st;
  const a = nightAlpha(st.time);
  const morning = st.time < 7 * 60 ? (7 * 60 - st.time) / 60 * 0.15 : 0;
  if (morning > 0) {
    ctx.globalAlpha = morning;
    ctx.fillStyle = '#ffb070';
    ctx.fillRect(0, 0, R.W, R.H);
    ctx.globalAlpha = 1;
  }
  const gloom = (st.weather === 'rain' || st.weather === 'snow' || st.typhoonDay) ? .25 : 0;
  const t = Math.min(1, a / 0.6 * .8 + gloom);
  if (t <= 0) return;
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = `rgb(${Math.round(255 - t * 120)},${Math.round(255 - t * 150)},${Math.round(255 - t * 160)})`;
  ctx.fillRect(0, 0, R.W, R.H);
  ctx.globalCompositeOperation = 'lighter';
  ctx.save();
  const n = H.n, z = H.wallZ;
  quadPath(ctx, [[-.3, -.3, z], [n, -.3, z], [n + .3, 0, 0], [n + .3, n + .3, 0], [0, n + .3, 0], [-.3, n, z]]);
  ctx.clip();
  const flick = Math.sin(R.t * 9) * .5 + Math.sin(R.t * 23) * .3;
  const glow = (wx, wy, z, r, col, k) => {
    const [sx, sy] = W2S(wx, wy);
    for (let i = 3; i >= 1; i--) {
      ctx.globalAlpha = k * t * .07 * (4 - i);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(sx, sy - z, r * i / 3 * 2, r * i / 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  glow(1.0, 6.0, 4, 34 + flick, '#ff9a40', 1.2);
  glow(.45, 3.5, 20, 22, '#ffd070', 1);
  ctx.globalAlpha = 1;
  ctx.restore();
  ctx.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- 飄字
export function floatText(fx, fy, text, iconName) {
  R.floats.push({ fx, fy, text, icon: iconName, t: 0, scene: G.player ? G.player.scene : 'farm' });
}
function drawFloats(ctx, dt) {
  ctx.font = '12px "Fusion Pixel 12px Proportional Traditional Chinese", monospace';
  ctx.textBaseline = 'top';
  R.floats = R.floats.filter(f => (f.t += dt) < 1.4);
  const scene = G.player ? G.player.scene : 'farm';
  for (const f of R.floats) {
    if ((f.scene || 'farm') !== scene) continue;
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
