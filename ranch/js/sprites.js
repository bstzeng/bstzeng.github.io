// 讀 art/sprites.json（Python 產生的唯一像素資料），在瀏覽器裡即時上色、鏡射、加輪廓。
let D = null;
let RGB = [];
const objCache = new Map();
const charCache = new Map();
const animCache = new Map();
const iconCache = new Map();

export async function loadSprites(url = 'art/sprites.json') {
  const res = await fetch(url);
  D = await res.json();
  RGB = D.palette.map(h => h ? [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] : null);
  return D;
}
export const data = () => D;

const IDX = new Int16Array(128).fill(0);
function idxTable() {
  if (IDX._ready) return;
  for (let i = 0; i < D.alpha.length; i++) IDX[D.alpha.charCodeAt(i)] = i + 1;
  IDX._ready = true;
}
// 解碼成 w×h 的代碼陣列
export function decode(enc, w, h) {
  idxTable();
  const out = new Uint8Array(w * h);
  if (!enc) return out;
  const [x0, y0, bw, bh, s] = enc;
  let i = 0;
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    const c = s.charCodeAt(i++);
    if (c !== 46) out[(y0 + y) * w + x0 + x] = IDX[c];
  }
  return out;
}

function canvasFrom(codes, w, h, colorOf, mirror = false) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = codes[y * w + x];
    if (!v) continue;
    const c = colorOf(v);
    if (!c) continue;
    const o = (y * w + (mirror ? w - 1 - x : x)) * 4;
    img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return cv;
}

// ---------------------------------------------------------------- 場景物件
export function obj(name, season = 0) {
  const o = D.objects[name];
  if (!o) return null;
  const si = o.s.length > 1 ? season : 0;
  const key = name + '@' + si;
  let c = objCache.get(key);
  if (!c) {
    c = { cv: canvasFrom(decode(o.s[si], o.w, o.h), o.w, o.h, v => RGB[v]), ax: o.ax, ay: o.ay, w: o.w, h: o.h };
    objCache.set(key, c);
  }
  return c;
}

// 柵欄：依四個鄰格是否也是柵欄，把柱子和橫木組起來（快取 16 種組合 × 四季）
export function fenceSprite(mask, season) {
  const key = 'fence' + mask + '@' + season;
  let c = objCache.get(key);
  if (c) return c;
  const post = obj('fence_post', season);
  const cv = document.createElement('canvas');
  cv.width = post.w; cv.height = post.h;
  const ctx = cv.getContext('2d');
  const parts = [];
  if (mask & 2) parts.push('mx');
  if (mask & 8) parts.push('my');
  parts.push('post');
  if (mask & 1) parts.push('px');
  if (mask & 4) parts.push('py');
  for (const p of parts) ctx.drawImage(obj(p === 'post' ? 'fence_post' : 'fence_rail_' + p, season).cv, 0, 0);
  c = { cv, ax: post.ax, ay: post.ay, w: post.w, h: post.h };
  objCache.set(key, c);
  return c;
}

// ---------------------------------------------------------------- 角色
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const layerCodes = new Map();
function codesFor(cam, d, action, f, key) {
  const k = cam + '|' + d + '|' + action + '|' + f + '|' + key;
  let c = layerCodes.get(k);
  if (!c) {
    const ch = D.char;
    const fr = ch.frames[cam][d][action][f];
    c = decode(fr[key], ch.w, ch.h);
    layerCodes.set(k, c);
  }
  return c;
}

export function lookKey(look) {
  return [look.skin, look.hair, look.hairc, look.shirt, look.pants, look.acc].join(',');
}

// 疊五層 → 沿整體外形加輪廓 → 需要時鏡射
export function charFrame(look, dir, action, f, cam = '1', data = D) {
  const key = (data === D ? '' : 'X') + lookKey(look) + '|' + cam + '|' + dir + '|' + action + '|' + f;
  let c = charCache.get(key);
  if (c) return c;
  const ch = data.char;
  const src = ch.mirror[dir] !== undefined ? ch.mirror[dir] : dir;
  const mirror = ch.mirror[dir] !== undefined;
  const w = ch.w, h = ch.h;
  const P = ch.pal;
  const pal = {
    skin: P.skins[look.skin].map(hex),
    eyes: P.eye.map(hex),
    cloth: [...P.shirts[look.shirt], ...P.pants[look.pants], P.shoe].map(hex),
    hair: P.hairs[look.hairc].map(hex),
    acc: look.acc ? P.acc[look.acc].map(hex) : [],
  };
  const order = [['skin', 'skin'], ['eyes', 'eyes'], ['cloth', 'cloth'], ['hair' + look.hair, 'hair']];
  if (look.acc) order.push(['acc' + look.acc, 'acc']);
  const col = new Array(w * h).fill(null);
  const getCodes = data === D ? codesFor : (cam, d, a, fr, k) => decode(ch.frames[cam][d][a][fr][k], w, h);
  for (const [lk, pk] of order) {
    const codes = getCodes(cam, String(src), action, f, lk);
    for (let i = 0; i < codes.length; i++) if (codes[i]) col[i] = pal[pk][codes[i] - 1];
  }
  const ol = hex(P.outline);
  const out = col.slice();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (col[y * w + x]) continue;
    if ((x > 0 && col[y * w + x - 1]) || (x < w - 1 && col[y * w + x + 1]) || (y > 0 && col[(y - 1) * w + x]) || (y < h - 1 && col[(y + 1) * w + x])) out[y * w + x] = ol;
  }
  const ids = new Uint8Array(w * h);
  for (let i = 0; i < out.length; i++) if (out[i]) ids[i] = 1;
  const cv = canvasFrom(ids, w, h, (v) => null, false);
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c2 = out[y * w + x];
    if (!c2) continue;
    const o = (y * w + (mirror ? w - 1 - x : x)) * 4;
    img.data[o] = c2[0]; img.data[o + 1] = c2[1]; img.data[o + 2] = c2[2]; img.data[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  c = { cv, ax: ch.ax, ay: ch.ay, w, h };
  charCache.set(key, c);
  return c;
}

// ---------------------------------------------------------------- 動物
const MIRROR_A = { 5: 3, 6: 2, 7: 1 };
export function animalFrame(sp, variant, action, f, dir, tint = null) {
  const key = sp + variant + action + f + '|' + dir + '|' + (tint || '');
  let c = animCache.get(key);
  if (c) return c;
  const a = D.animals[sp];
  const src = MIRROR_A[dir] !== undefined ? MIRROR_A[dir] : dir;
  const codes = decode(a[variant][action][f][src], a.w, a.h);
  const colorOf = tint === 'sick'
    ? v => { const c2 = RGB[v]; return v === 1 ? c2 : [c2[0] * .72 + 20, c2[1] * .8 + 28, c2[2] * .7 + 10].map(Math.round); }
    : v => RGB[v];
  c = { cv: canvasFrom(codes, a.w, a.h, colorOf, MIRROR_A[dir] !== undefined), ax: a.ax, ay: a.ay, w: a.w, h: a.h };
  animCache.set(key, c);
  return c;
}

// ---------------------------------------------------------------- 圖示
export function icon(name) {
  let c = iconCache.get(name);
  if (c) return c;
  const s = D.icons[name];
  if (!s) return null;
  c = canvasFrom(decode([0, 0, 16, 16, s], 16, 16), 16, 16, v => RGB[v]);
  iconCache.set(name, c);
  return c;
}
export function iconURL(name) {
  const c = icon(name);
  if (!c) return '';
  if (!c._url) c._url = c.toDataURL();
  return c._url;
}
