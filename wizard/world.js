// 魔導試煉場：地形高度與中古城鎮佈局（產生磚塊清單）
// 座標：城鎮中心 (0,0)，北方是 -z（城堡），南方 +z（河流、出生山丘）

export const MAT = {
  STONE: 0, PLASTER: 1, TIMBER: 2, TILE: 3, SLATE: 4, THATCH: 5, WOOD: 6, CLOTH: 7, METAL: 8, WINDOW: 9, DARK: 10, EARTH: 11,
};
// 材質：顏色、密度、是否可燃、硬度（越高越難打碎）
export const MATS = [
  { name: 'stone',   col: 0xc9bfa9, vary: .08, dens: 2.2, burn: false, tough: 1.0 },
  { name: 'plaster', col: 0xf6e7c6, vary: .05, dens: 1.6, burn: false, tough: .7 },
  { name: 'timber',  col: 0x7a4a2a, vary: .08, dens: .9,  burn: true,  tough: .6 },
  { name: 'tile',    col: 0xd9573c, vary: .10, dens: 1.4, burn: false, tough: .6 },
  { name: 'slate',   col: 0x4f6f9e, vary: .08, dens: 1.8, burn: false, tough: .8 },
  { name: 'thatch',  col: 0xe0b85c, vary: .08, dens: .6,  burn: true,  tough: .4 },
  { name: 'wood',    col: 0xb07a43, vary: .10, dens: .8,  burn: true,  tough: .5 },
  { name: 'cloth',   col: 0xffffff, vary: 0,   dens: .4,  burn: true,  tough: .3 },
  { name: 'metal',   col: 0xe1b33c, vary: .03, dens: 4.0, burn: false, tough: 1.4 },
  { name: 'window',  col: 0x35507e, vary: .05, dens: 1.0, burn: false, tough: .3 },
  { name: 'dark',    col: 0x9d978c, vary: .07, dens: 2.4, burn: false, tough: 1.2 },
  { name: 'earth',   col: 0x9c7450, vary: .10, dens: 2.0, burn: false, tough: .8 },
];
export const SHAPE = { BOX: 0, CONE: 1, PYRAMID: 2 };

// ---------- 雜訊 ----------
function hash(x, z) { let h = (x * 374761393 + z * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
}
const fbm = (x, z) => vnoise(x, z) * .6 + vnoise(x * 2.1 + 5, z * 2.1 - 3) * .28 + vnoise(x * 4.3 - 7, z * 4.3 + 1) * .12;
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export const WORLD = 160;           // 地圖半邊長
export const TOWN_R = 62;            // 城牆半徑
export const CASTLE = { x: 0, z: -40, h: 6 };
export const SPAWN = { x: 0, z: 124, yaw: 0 };   // 面向 -z（北）
export const riverZ = (x) => 84 + 4 * Math.sin(x / 20) + 2 * Math.sin(x / 7.3);
export const WATER_Y = -1.3;

export function groundH(x, z) {
  const r = Math.hypot(x, z);
  let h = fbm(x * .018, z * .018) * 3.2 + fbm(x * .06 + 9, z * .06) * .5;
  h *= sstep(66, 84, r);
  // 城堡台地
  const dc = Math.hypot(x - CASTLE.x, z - CASTLE.z);
  h += CASTLE.h * (1 - sstep(21, 31, dc));
  // 出生山丘
  const ds = Math.hypot(x * .85, z - 132);
  h += 15 * Math.exp(-((ds / 24) ** 2));
  // 邊界山脈
  const e = Math.max(Math.abs(x), Math.abs(z));
  h += sstep(128, 158, e) * 26 + sstep(128, 158, e) * fbm(x * .05, z * .05) * 8;
  // 河道
  const dr = Math.abs(z - riverZ(x));
  const carve = 1 - sstep(4, 8.5, dr);
  h = h * (1 - carve) + (-2.8) * carve;
  return h;
}

// 地表顏色分類（0 草 1 路 2 廣場 3 沙 4 岩）
export function groundKind(x, z) {
  const dr = Math.abs(z - riverZ(x));
  if (dr < 7) return 3;
  const r = Math.hypot(x, z);
  if (Math.hypot(x, z - 8) < 13) return 2;
  if (r < TOWN_R) {
    if (Math.abs(x) < 4.2 && z > -24) return 1;
    if (Math.abs(z - 9) < 3.6) return 1;
  } else if (Math.abs(x + Math.sin(z / 9) * 1.5) < 3 && z > 0 && z < 120) return 1;
  if (Math.max(Math.abs(x), Math.abs(z)) > 140) return 4;
  return 0;
}

// ---------- 建造器 ----------
class Builder {
  constructor(out, bld, cx, cz, yaw, baseY) {
    this.out = out; this.bld = bld; this.cx = cx; this.cz = cz; this.H = yaw; this.y0 = baseY;
    this.c = Math.cos(yaw); this.s = Math.sin(yaw);
  }
  // 本地座標 → 世界
  add(lx, ly, lz, sx, sy, sz, mat, o = {}) {
    if (sx < .12 || sy < .08 || sz < .08) return;
    const wx = this.cx + lx * this.c + lz * this.s, wz = this.cz - lx * this.s + lz * this.c;
    this.out.push({ x: wx, y: this.y0 + ly, z: wz, sx, sy, sz, mat, bld: this.bld, yaw: this.H + (o.yaw || 0), pitch: o.pitch || 0, shape: o.shape || 0, tint: o.tint, spin: o.spin });
  }
  // 牆：沿 (x0,z0)->(x1,z1)，y 從 ya 到 yb，厚度 t
  wall(x0, z0, x1, z1, ya, yb, t, bl, bh, mat, holes = [], o = {}) {
    const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz);
    if (L < .1) return;
    const ux = dx / L, uz = dz / L, yaw = Math.atan2(-dz, dx);
    const nC = Math.max(1, Math.round((yb - ya) / bh)), h = (yb - ya) / nC;
    const n = Math.max(1, Math.round(L / bl)), b = L / n;
    for (let k = 0; k < nC; k++) {
      const yc = ya + (k + .5) * h;
      const mk = o.matFn ? o.matFn(k, yc) : mat;
      let segs = [];
      if (k % 2 === 0 || n === 1) for (let i = 0; i < n; i++) segs.push([i * b, (i + 1) * b]);
      else { segs.push([0, b / 2]); for (let i = 0; i < n - 1; i++) segs.push([b / 2 + i * b, b / 2 + (i + 1) * b]); segs.push([L - b / 2, L]); }
      for (const hl of holes) {
        if (yc < hl.y0 || yc > hl.y1) continue;
        const ns = [];
        for (const [a, c] of segs) {
          if (c <= hl.u0 + .02 || a >= hl.u1 - .02) { ns.push([a, c]); continue; }
          if (hl.u0 - a > .2) ns.push([a, hl.u0]);
          if (c - hl.u1 > .2) ns.push([hl.u1, c]);
        }
        segs = ns;
      }
      for (const [a, c] of segs) {
        const m = (a + c) / 2;
        this.add(x0 + ux * m, yc, z0 + uz * m, (c - a) * .97, h * .96, t, mk, { yaw });
      }
    }
    // 窗戶玻璃
    for (const hl of holes) if (hl.glass) {
      const m = (hl.u0 + hl.u1) / 2;
      this.add(x0 + ux * m, (hl.y0 + hl.y1) / 2, z0 + uz * m, hl.u1 - hl.u0, hl.y1 - hl.y0, .12, MAT.WINDOW, { yaw });
    }
  }
  // 矩形四面牆（寬 W 沿 x、深 D 沿 z，中心為原點）
  box(W, D, ya, yb, t, bl, bh, mat, holes = {}, o = {}) {
    const hw = W / 2, hd = D / 2;
    this.wall(-hw, hd - t / 2, hw, hd - t / 2, ya, yb, t, bl, bh, mat, holes.front || [], o);
    this.wall(hw, -hd + t / 2, -hw, -hd + t / 2, ya, yb, t, bl, bh, mat, holes.back || [], o);
    this.wall(hw - t / 2, hd - t, hw - t / 2, -hd + t, ya, yb, t, bl, bh, mat, holes.right || [], o);
    this.wall(-hw + t / 2, -hd + t, -hw + t / 2, hd - t, ya, yb, t, bl, bh, mat, holes.left || [], o);
  }
  // 山牆（屋脊沿 x，三角形在 x=±W/2）
  gables(W, D, y, rise, t, bh, mat) {
    const m = Math.max(1, Math.round(rise / bh)), h = rise / m;
    for (const sx of [-1, 1]) for (let k = 0; k < m; k++) {
      const w = (D - t * 2) * (1 - (k + .5) / m);
      if (w < .3) continue;
      this.add(sx * (W / 2 - t / 2), y + (k + .5) * h, 0, t, h * .96, w, mat);
    }
  }
  // 人字屋頂（屋脊沿 x）
  gableRoof(W, D, y, rise, mat, ov = .45, th = .28) {
    const half = D / 2, a = Math.atan2(rise, half), sl = Math.hypot(rise, half) + ov;
    const n = Math.max(1, Math.round((W + ov * 2) / 1.8)), sw = (W + ov * 2) / n;
    for (const sd of [1, -1]) for (let i = 0; i < n; i++) {
      const lx = -W / 2 - ov + (i + .5) * sw;
      // 斜面中心（沿斜面從屋脊往下 sl/2），再沿法線上移 th/2
      const cz = sd * Math.cos(a) * sl / 2, cy = y + rise - Math.sin(a) * sl / 2;
      const nz = sd * Math.sin(a), ny = Math.cos(a);
      this.add(lx, cy + ny * th / 2, cz + nz * th / 2, sw * .985, th, sl, mat, { pitch: sd * a });
    }
  }
  // 圓塔
  round(cx, cz, R, ya, yb, t, bh, mat, o = {}) {
    const nC = Math.max(1, Math.round((yb - ya) / bh)), h = (yb - ya) / nC;
    for (let k = 0; k < nC; k++) {
      const yc = ya + (k + .5) * h;
      const r = o.taper ? R * (1 - o.taper * (k / nC)) : R;
      const n = Math.max(6, Math.round(Math.PI * 2 * r / (o.bl || 1.4)));
      const off = (k % 2) * .5;
      for (let i = 0; i < n; i++) {
        if (o.skip && o.skip(i, n, k, yc)) continue;
        const ph = (i + off) / n * Math.PI * 2;
        const px = cx + Math.cos(ph) * r, pz = cz + Math.sin(ph) * r;
        this.add(px, yc, pz, 2 * Math.PI * r / n * .97, h * .96, t, o.matFn ? o.matFn(k) : mat, { yaw: Math.atan2(-Math.cos(ph), -Math.sin(ph)) });
      }
    }
  }
  // 城垛（沿牆每隔一塊）
  crenels(x0, z0, x1, z1, y, t, size, mat) {
    const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), yaw = Math.atan2(-dz, dx);
    const n = Math.max(1, Math.floor(L / (size * 2)));
    for (let i = 0; i < n; i++) {
      const m = (i + .5) / n * L;
      this.add(x0 + dx / L * m, y + size * .4, z0 + dz / L * m, size, size * .8, t, mat, { yaw });
    }
  }
}

// ---------- 建築 ----------
function house(out, bld, x, z, yaw, R, opt = {}) {
  const W = opt.W || 6 + Math.round(R() * 2), D = opt.D || 5 + Math.round(R() * 1.5 * 2) / 2;
  const two = opt.two ?? R() < .55;
  const base = groundH(x, z);
  const b = new Builder(out, bld, x, z, yaw, base - .2);
  const bl = 1.2, bh = .6, t = .5;
  const h1 = 2.6, h2 = two ? 2.4 : 0;
  const lowMat = opt.lowMat ?? (R() < .6 ? MAT.STONE : MAT.PLASTER);
  const upMat = opt.upMat ?? MAT.PLASTER;
  // 窗
  const wins = (len, y0, door) => {
    const hs = []; const nw = Math.max(1, Math.floor((len - 1.5) / 2.4));
    for (let i = 0; i < nw; i++) {
      const u = len * (i + 1) / (nw + 1);
      if (door && Math.abs(u - len / 2) < 1.3) continue;
      hs.push({ u0: u - .45, u1: u + .45, y0, y1: y0 + .95, glass: true });
    }
    return hs;
  };
  const doorH = { u0: W / 2 - .65, u1: W / 2 + .65, y0: 0, y1: 2.15 };
  const sideL = D - t * 2;
  b.box(W, D, 0, h1, t, bl, bh, lowMat, {
    front: [doorH, ...wins(W, 1.0, true)], back: wins(W, 1.0), left: R() < .5 ? wins(sideL, 1.0) : [], right: R() < .5 ? wins(sideL, 1.0) : [],
  });
  let top = h1;
  if (two) {
    // 木樑層
    b.box(W + .1, D + .1, h1, h1 + .28, t + .05, 1.6, .28, MAT.TIMBER);
    b.box(W, D, h1 + .28, h1 + .28 + h2, t, bl, bh, upMat, { front: wins(W, h1 + 1.1), back: wins(W, h1 + 1.1), left: wins(sideL, h1 + 1.1), right: wins(sideL, h1 + 1.1) });
    // 角柱
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(sx * (W / 2 - .05), h1 + .28 + h2 / 2, sz * (D / 2 - .05), .32, h2, .32, MAT.TIMBER);
    top = h1 + .28 + h2;
  }
  const rise = D * .48;
  const gMat = two ? upMat : lowMat;
  b.gables(W, D, top, rise, t, .6, gMat === MAT.STONE ? MAT.PLASTER : gMat);
  const roofMat = opt.roof ?? (R() < .22 ? MAT.THATCH : MAT.TILE);
  b.gableRoof(W, D, top, rise, roofMat);
  if (opt.chimney ?? R() < .5) {
    const cx = (R() < .5 ? -1 : 1) * (W / 2 - 1.2);
    b.wall(cx - .45, -D / 4, cx + .45, -D / 4, top, top + rise + 1, .8, .9, .55, MAT.STONE);
  }
  return { x, z, W, D };
}

function stall(out, bld, x, z, yaw, R) {
  const b = new Builder(out, bld, x, z, yaw, groundH(x, z));
  const W = 3, D = 2;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(sx * (W / 2 - .1), sz > 0 ? 1.1 : 1.35, sz * (D / 2 - .1), .16, sz > 0 ? 2.2 : 2.7, .16, MAT.WOOD);
  b.add(0, .45, D / 2 - .25, W - .3, .9, .5, MAT.WOOD);
  const cols = [0xd9483b, 0x3b6fd9, 0xf2c94c, 0x3fae6a, 0xe8e2d0];
  const c1 = cols[Math.floor(R() * cols.length)];
  const a = .2;
  for (let i = 0; i < 3; i++) b.add(-W / 2 + .1 + (i + .5) * (W + .2) / 3 - .1, 2.55, 0, (W + .2) / 3 * .98, .1, D + .5, MAT.CLOTH, { pitch: a, tint: i % 2 ? 0xffffff : c1 });
  // 貨品
  for (let i = 0; i < 3; i++) b.add(-.9 + i * .9, 1.05, D / 2 - .25, .5, .3, .35, MAT.WOOD, { tint: [0xd94a3a, 0xf0a030, 0x7bbf3a][i] });
}

function fountain(out, bld, x, z) {
  const b = new Builder(out, bld, x, z, 0, groundH(x, z));
  b.round(0, 0, 4, 0, .9, .5, .45, MAT.STONE, { bl: 1.3 });
  b.round(0, 0, .7, 0, 2.2, .45, .55, MAT.STONE, { bl: .8 });
  b.add(0, 2.4, 0, 2.2, .25, 2.2, MAT.STONE);
  b.add(0, 2.8, 0, .5, .6, .5, MAT.STONE);
}

function church(out, bld, x, z, yaw) {
  const base = groundH(x, z);
  const b = new Builder(out, bld, x, z, yaw, base - .2);
  const W = 18, D = 10, H = 7.2, bl = 1.5, bh = .72, t = .7;
  const tall = (len) => { const hs = []; for (let u = 3; u < len - 2; u += 3.2) hs.push({ u0: u - .5, u1: u + .5, y0: 2.2, y1: 5.6, glass: true }); return hs; };
  // 屋脊沿 x：正面在 +x（鐘塔）
  b.box(W, D, 0, H, t, bl, bh, MAT.STONE, { front: tall(W), back: tall(W), left: [], right: [{ u0: (D - 2 * t) / 2 - 1, u1: (D - 2 * t) / 2 + 1, y0: 0, y1: 3.4 }] });
  b.gables(W, D, H, 4.8, t, .8, MAT.STONE);
  b.gableRoof(W, D, H, 4.8, MAT.SLATE, .5, .32);
  // 尖塔（在 +x 端）
  const sx = W / 2 + 2.2;
  const T = new Builder(out, bld, x + Math.cos(yaw) * sx, z - Math.sin(yaw) * sx, yaw, base - .2);
  T.box(4.4, 4.4, 0, 15, .7, 1.4, .72, MAT.STONE, { front: [{ u0: 1.4, u1: 3, y0: 11.5, y1: 13.8 }], back: [{ u0: 1.4, u1: 3, y0: 11.5, y1: 13.8 }], right: [{ u0: 1, u1: 2, y0: 0, y1: 3.2 }, { u0: .9, u1: 2.1, y0: 11.5, y1: 13.8 }], left: [{ u0: .9, u1: 2.1, y0: 0, y1: 3.2 }, { u0: .9, u1: 2.1, y0: 11.5, y1: 13.8 }] });
  T.crenels(-2.2, 2.2, 2.2, 2.2, 15, .6, .7, MAT.STONE);
  T.add(0, 19.5, 0, 3.4, 9, 3.4, MAT.SLATE, { shape: SHAPE.PYRAMID, yaw: Math.PI / 4 });
}

function bellTower(out, bld, x, z) {
  const base = groundH(x, z);
  const b = new Builder(out, bld, x, z, .2, base - .2);
  const S = 5.4, H = 15;
  const arch = (len) => [{ u0: len / 2 - 1, u1: len / 2 + 1, y0: 12, y1: 14.6 }];
  b.box(S, S, 0, H, .7, 1.4, .75, MAT.STONE, { front: [{ u0: S / 2 - .7, u1: S / 2 + .7, y0: 0, y1: 2.6 }, ...arch(S)], back: arch(S), left: arch(S - 1.4), right: arch(S - 1.4) });
  // 時鐘面
  b.add(0, 9.6, S / 2 + .05, 2.2, 2.2, .2, MAT.PLASTER, { tint: 0xfaf3dd });
  b.add(0, 9.9, S / 2 + .18, .16, 1, .1, MAT.TIMBER);
  b.add(.3, 9.6, S / 2 + .18, .7, .14, .1, MAT.TIMBER);
  b.add(0, H + .2, 0, S + .4, .4, S + .4, MAT.STONE);
  b.add(0, 14.8, 0, S - 1.4, .3, .4, MAT.TIMBER);
  b.add(0, 13.75, 0, 1.6, 1.8, 1.6, MAT.METAL, { shape: SHAPE.CONE });
  b.add(0, H + 3.6, 0, S * .78, 6.4, S * .78, MAT.TILE, { shape: SHAPE.PYRAMID, yaw: Math.PI / 4 });
}

function windmill(out, bld, x, z, yaw) {
  const base = groundH(x, z);
  const b = new Builder(out, bld, x, z, yaw, base - .2);
  b.round(0, 0, 3.2, 0, 10, .7, .7, MAT.PLASTER, { bl: 1.3, taper: .3, skip: (i, n, k) => (k < 3 && i === Math.round(n * .25)) || (k === 8 && i === Math.round(n * .25)) });
  b.add(0, 11.4, 0, 3.4, 3, 3.4, MAT.THATCH, { shape: SHAPE.CONE });
  // 軸心（一般磚塊），葉片繞軸心旋轉
  const hz = 2.75, hy = 9.8;
  b.add(0, hy, hz, .8, .8, 1.1, MAT.TIMBER, { spin: { hub: true } });
  const hx = x + hz * Math.sin(yaw), hzw = z + hz * Math.cos(yaw), hyw = base - .2 + hy;
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2;
    out.push({ spin: { hx, hy: hyw, hz: hzw, H: yaw, a, r: 4.1, off: 0, zo: .65 }, sx: 7.4, sy: .26, sz: .22, mat: MAT.WOOD, bld, shape: 0 });
    for (let j = 0; j < 3; j++) out.push({ spin: { hx, hy: hyw, hz: hzw, H: yaw, a, r: 1.7 + j * 1.95, off: .55, zo: .7 }, sx: 1.9, sy: .9, sz: .1, mat: MAT.CLOTH, tint: 0xf5efe0, bld, shape: 0 });
  }
}

function castle(out, bld0, R) {
  const { x: X, z: Z } = CASTLE;
  const y0 = groundH(X, Z) - .3;
  const bl = 1.8, bh = .9;
  let bld = bld0;
  // 主樓
  const K = new Builder(out, bld++, X, Z - 2, 0, y0);
  const kw = 11;
  const kwin = (len) => { const hs = []; for (const yy of [5, 9.4]) for (let u = 2.6; u < len - 1.5; u += 3) hs.push({ u0: u - .4, u1: u + .4, y0: yy, y1: yy + 1.6, glass: true }); return hs; };
  K.box(kw, kw, 0, 15.3, 1, bl, bh, MAT.DARK, { front: [{ u0: kw / 2 - 1, u1: kw / 2 + 1, y0: 0, y1: 3.2 }, ...kwin(kw)], back: kwin(kw), left: kwin(kw - 2), right: kwin(kw - 2) });
  for (const [a, c, d, e] of [[-5.5, 5, 5.5, 5], [5.5, -5, -5.5, -5], [5, 5.5, 5, -5.5], [-5, -5.5, -5, 5.5]]) K.crenels(a, c, d, e, 15.3, 1, 1, MAT.DARK);
  // 屋頂平台
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) K.add(-3 + i * 3, 15.05, -3 + j * 3, 3, .5, 3, MAT.DARK);
  // 主樓小塔
  K.round(4, -4, 1.5, 15.3, 18.5, .5, .8, MAT.DARK, { bl: 1.2 });
  K.add(4, 20.3, -4, 2.2, 3.6, 2.2, MAT.SLATE, { shape: SHAPE.CONE });
  // 城牆與角塔
  const hw = 13, hd = 11, cz = Z;
  const C = new Builder(out, bld++, X, cz, 0, y0);
  const t = 1.4, wh = 7.2;
  const gate = [{ u0: hw - 2, u1: hw + 2, y0: 0, y1: 4.4 }];
  C.wall(-hw + 2.5, hd, hw - 2.5, hd, 0, wh, t, bl, bh, MAT.STONE, gate.map(g => ({ ...g, u0: g.u0 - 2.5, u1: g.u1 - 2.5 })));
  C.wall(hw - 2.5, -hd, -hw + 2.5, -hd, 0, wh, t, bl, bh, MAT.STONE);
  C.wall(hw, hd - 2.5, hw, -hd + 2.5, 0, wh, t, bl, bh, MAT.STONE);
  C.wall(-hw, -hd + 2.5, -hw, hd - 2.5, 0, wh, t, bl, bh, MAT.STONE);
  C.crenels(-hw + 2.5, hd, -2.2, hd, wh, t, 1, MAT.STONE);
  C.crenels(2.2, hd, hw - 2.5, hd, wh, t, 1, MAT.STONE);
  C.crenels(hw - 2.5, -hd, -hw + 2.5, -hd, wh, t, 1, MAT.STONE);
  C.crenels(hw, hd - 2.5, hw, -hd + 2.5, wh, t, 1, MAT.STONE);
  C.crenels(-hw, -hd + 2.5, -hw, hd - 2.5, wh, t, 1, MAT.STONE);
  // 城門上方門樓
  C.wall(-3.2, hd + 1.2, 3.2, hd + 1.2, wh, wh + 2.2, 1, 1.6, .9, MAT.STONE, [{ u0: 2.6, u1: 3.8, y0: wh + .4, y1: wh + 1.6, glass: true }]);
  for (const [tx, tz] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) {
    const T = new Builder(out, bld++, X + tx, cz + tz, 0, y0);
    T.round(0, 0, 2.8, 0, 11.7, 1, bh, MAT.STONE, { bl: 1.6, skip: (i, n, k) => k > 6 && k < 9 && i % 4 === 0 });
    T.round(0, 0, 3.1, 11.7, 12.6, .7, .9, MAT.STONE, { bl: 1.2, skip: (i) => i % 2 === 1 });
    T.add(0, 14.6, 0, 3.6, 5.4, 3.6, MAT.SLATE, { shape: SHAPE.CONE });
  }
  // 旗幟
  K.add(4, 23.2, -4, .1, 2.2, .1, MAT.WOOD);
  K.add(4.7, 23.7, -4, 1.3, .8, .06, MAT.CLOTH, { tint: 0x2f5bd3 });
  return bld;
}

function townWall(out, bld0) {
  let bld = bld0;
  const N = 22, R = TOWN_R;
  const pts = [];
  for (let i = 0; i < N; i++) { const a = (i + .5) / N * Math.PI * 2; pts.push([Math.sin(a) * R, Math.cos(a) * R]); }
  for (let i = 0; i < N; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % N];
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    const gy = Math.min(groundH(x0, z0), groundH(x1, z1), groundH(mx, mz)) - .6;
    const b = new Builder(out, bld++, 0, 0, 0, gy);
    const L = Math.hypot(x1 - x0, z1 - z0);
    const gate = i === N - 1;   // 這一段跨過正南方 → 城門
    const ux = (x1 - x0) / L, uz = (z1 - z0) / L;
    if (!gate) {
      b.wall(x0, z0, x1, z1, 0, 6, 1.4, 2.2, 1.1, MAT.STONE);
      b.crenels(x0, z0, x1, z1, 6, 1.4, 1.1, MAT.STONE);
      continue;
    }
    const g0 = L / 2 - 5.4, g1 = L / 2 + 5.4;
    b.wall(x0, z0, x0 + ux * g0, z0 + uz * g0, 0, 6, 1.4, 2.2, 1.1, MAT.STONE);
    b.wall(x0 + ux * g1, z0 + uz * g1, x1, z1, 0, 6, 1.4, 2.2, 1.1, MAT.STONE);
    b.crenels(x0, z0, x0 + ux * g0, z0 + uz * g0, 6, 1.4, 1.1, MAT.STONE);
    b.crenels(x0 + ux * g1, z0 + uz * g1, x1, z1, 6, 1.4, 1.1, MAT.STONE);
    const wyaw = Math.atan2(-uz, ux);
    for (const s of [-1, 1]) {
      const u = L / 2 + s * 3.6, gx = x0 + ux * u, gz = z0 + uz * u;
      const T = new Builder(out, bld++, gx, gz, wyaw, gy);
      T.box(3.6, 3.6, 0, 8.4, .8, 1.4, .8, MAT.STONE, { front: [{ u0: 1.3, u1: 2.3, y0: 6.2, y1: 7.4, glass: true }], back: [{ u0: 1.3, u1: 2.3, y0: 6.2, y1: 7.4, glass: true }] });
      T.crenels(-1.8, 1.4, 1.8, 1.4, 8.4, .8, .8, MAT.STONE);
      T.crenels(-1.8, -1.4, 1.8, -1.4, 8.4, .8, .8, MAT.STONE);
    }
    const B2 = new Builder(out, bld++, mx, mz, wyaw, gy);
    B2.add(0, 5.15, 0, 3.7, .7, 1.4, MAT.TIMBER);
    B2.add(0, 5.85, 0, 3.7, .7, 1.4, MAT.STONE);
  }
  return bld;
}

function bridge(out, bld) {
  const zc = riverZ(0), L = 24;
  const hN = groundH(0, zc - L / 2), hS = groundH(0, zc + L / 2);
  const b = new Builder(out, bld, 0, 0, 0, 0);
  const n = 16, hw = 2.6;
  const deck = (zz) => hN + (hS - hN) * ((zz - zc) / L + .5) + 1.0 * Math.cos((zz - zc) / (L / 2) * Math.PI / 2);
  for (let i = 0; i < n; i++) {
    const zz = zc - L / 2 + (i + .5) * L / n, y = deck(zz);
    for (const xx of [-1.75, 0, 1.75]) b.add(xx, y - .2, zz, 1.72, .5, L / n * .97, MAT.STONE);
    for (const s of [-1, 1]) b.add(s * (hw + .1), y + .45, zz, .5, .8, L / n * .97, MAT.STONE);
  }
  for (const dz of [-4.5, 0, 4.5]) {
    const zz = zc + dz, top = deck(zz) - .45, bot = -3.1, k = 4, h = (top - bot) / k;
    for (let j = 0; j < k; j++) b.add(0, bot + (j + .5) * h, zz, 4.6, h * .96, 1.4, MAT.STONE);
  }
}

// ---------- 整個世界 ----------
export function buildTown() {
  const R = rng(20261130);
  const bricks = [];
  const lots = [];
  const names = [];
  let bld = 0;
  const reg = (name) => { names[bld] = name; return bld++; };

  // 主街兩側（南半部），房子面向街道
  const special = { 2: 'tavern', 5: 'smithy' };
  let li = 0;
  for (const zz of [24, 33, 42, 51]) for (const s of [-1, 1]) {
    const x = s * 10.5, z = zz;
    const yaw = s > 0 ? -Math.PI / 2 : Math.PI / 2; // 正面朝向街道
    const kind = special[li++];
    if (kind === 'tavern') house(bricks, reg('酒館'), x, z, yaw, R, { W: 8.4, D: 6.5, two: true, roof: MAT.TILE, chimney: true, lowMat: MAT.STONE });
    else if (kind === 'smithy') house(bricks, reg('鐵匠鋪'), x, z, yaw, R, { W: 7, D: 6, two: false, roof: MAT.SLATE, chimney: true, lowMat: MAT.STONE });
    else house(bricks, reg('民宅'), x, z, yaw, R);
  }
  // 東西街兩側
  for (const xx of [17, 26, 35, 44]) for (const s of [-1, 1]) {
    house(bricks, reg('民宅'), s * xx, -.5, 0, R);   // 北側，正面朝 +z（街）
  }
  for (const xx of [20, 29, 38]) for (const s of [-1, 1]) {
    if (s > 0 && xx === 38) continue; // 風車預留
    house(bricks, reg('民宅'), s * xx, 19, Math.PI, R);
  }
  // 廣場：噴泉與市集
  fountain(bricks, reg('噴泉'), 0, 8);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + .5;
    if (Math.abs(Math.sin(a)) > .85) continue;
    stall(bricks, reg('市集攤位'), Math.cos(a) * 9.5, 8 + Math.sin(a) * 9.5, Math.atan2(-Math.cos(a), -Math.sin(a)), R);
  }
  church(bricks, reg('教堂'), -28, -18, 0);
  bellTower(bricks, reg('鐘樓'), 24, -16);
  windmill(bricks, reg('風車'), 42, 34, -.4);
  bld = castle(bricks, bld, R);
  for (let i = names.length; i < bld; i++) names[i] = '城堡';
  const wb = bld; bld = townWall(bricks, bld);
  for (let i = wb; i < bld; i++) names[i] = '城牆';
  bridge(bricks, reg('石橋'));
  // 北側幾棟外圍小屋
  for (const [x, z, yaw] of [[-40, 32, .3], [-46, 8, 1.2], [-20, 40, -.2], [48, 6, -1.4]]) house(bricks, reg('民宅'), x, z, yaw, R, { two: false });
  return { bricks, names, nBld: bld };
}

// 樹木位置
export function buildTrees() {
  const R = rng(77);
  const trees = [];
  const ok = (x, z) => {
    const r = Math.hypot(x, z);
    if (r < 72) return false;
    if (Math.max(Math.abs(x), Math.abs(z)) > 150) return false;
    if (Math.abs(z - riverZ(x)) < 9) return false;
    if (Math.abs(x) < 30 && z > 58 && z < 152) return false;  // 出生點往城鎮的視野保持開闊
    if (Math.abs(x) < 7 && z > 55) return false;
    for (const t of trees) if ((t.x - x) ** 2 + (t.z - z) ** 2 < 20) return false;
    return true;
  };
  let tries = 0;
  while (trees.length < 300 && tries++ < 9000) {
    const a = R() * Math.PI * 2, r = 72 + Math.sqrt(R()) * 80;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (!ok(x, z)) continue;
    // 叢聚：雜訊高的地方比較密
    if (fbm(x * .03, z * .03) < -.25 && R() < .7) continue;
    trees.push({ x, z, y: groundH(x, z), s: .8 + R() * .55, kind: R() < .55 ? 0 : 1, rot: R() * 6.28 });
  }
  // 城內幾棵裝飾樹
  for (const [x, z] of [[-14, -4], [14, 36], [-36, 0], [33, 8], [-8, -14], [8, -14]]) trees.push({ x, z, y: groundH(x, z), s: .8, kind: 1, rot: R() * 6 });
  return trees;
}

// 怪物活動範圍判定（樹林）
export function inForest(x, z) {
  const r = Math.hypot(x, z);
  return r > 76 && Math.max(Math.abs(x), Math.abs(z)) < 146 && Math.abs(z - riverZ(x)) > 10 && !(Math.abs(x) < 30 && z > 58);
}
