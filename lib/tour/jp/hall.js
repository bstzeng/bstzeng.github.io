// 分間式的日本木造殿舍：給柱線與每面的間記號，產生外觀、隔間、天花、緣側、屋頂與走動資料
import { K, T, W, PI, at, hit, slab, alpha } from '../kx.js'; import { mkDim } from '../cn/park.js';
import { SU, IN, row, post, koran, deck, ceil, steps, kumi, roofJ, kara, lin } from './bld.js';
export const FLO = { tata: [T.tata, 0xf4f0d8], plank: [T.plank, 0xd8c4a8], dark: [T.lacquer, 0x605850], stone: [T.stoneC, 0xd0c8b8], tile: [T.paveBrick, 0xb8b4ac], earth: [T.ground, 0xc8b8a0], carpet: [T.carpet, 0xd8a090], black: [T.lacquer, 0x8a8480], mod: [T.plank, 0xe8dcc8] };
const CE = { goten: [T.goten, 0xe8dccc, .8], board: [T.plast, 0xdcb688, .86], plast: [T.plast, 0xf4efe4, .9], hoo: [T.hoo, W, .95], hiten: [T.hiten, W, .95], enryu: [T.enryu, W, .95], open: null };
// s：{X,Z 柱線, hb 地板高, h 柱高, dh 門高, S E N W 每面記號, st, fl 地板, fz [[r,種類]], ce 天花, en:[南東北西] 緣寬, er 高欄, in:[隔間…], roof:{…}|0, steps:[[面,位置,寬,級高頂?]], ped 台基, kum 斗拱帶高, cols 內柱, holes, ko 唐破風}
export function hallJ(s) { const { X, Z, hb = .55, h = 3, st = SU } = s, x0 = X[0], x1 = X.at(-1), z0 = Z[0], z1 = Z.at(-1), en = s.en || [0, 0, 0, 0], dh = s.dh || 2, r = s.r || .11, HW = Math.max(-x0, x1), HD = Math.max(-z0, z1); s.x0 = x0; s.x1 = x1; s.z0 = z0; s.z1 = z1;
  const DK = [x0 - en[3], z0 - en[2], x1 + en[1], z1 + en[0]];
  return { s, dim: b => mkDim(b, { hw: HW, hd: HD, W: b.f % 2 ? b.d : b.w, D: b.f % 2 ? b.w : b.d, hb, ch: h, hc: s.hc || h, wt: .1, zf: z1, dx: s.dx || 0, H: s.H || 8, ...(s.dim || {}) }), P: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], make: (b, d, lod) => { const g = K.g, L = lod ? 1 : 0; g.ind = 0;
      if (s.ped) { const e = s.ped; slab(DK[0] - e, DK[1] - e, DK[2] + e, DK[3] + e, s.ph ?? .18, .5, { top: s.pm || [T.stoneC, 0xdcd4c4], side: st.ped }); g.L(...st.ped, .85); g.box((DK[0] + DK[2]) / 2, -.6, (DK[1] + DK[3]) / 2, DK[2] - DK[0] + e * 2, (s.ph ?? .18) + .6, DK[3] - DK[1] + e * 2, 'nsew'); }
      // 地板
      const F = s.fz || [[[x0, z0, x1, z1], s.fl || 'tata']]; for (const [q, m, y = hb] of F) { const M = FLO[m] || m; g.ind = L ? 60 : 235; slab(q[0], q[1], q[2], q[3], y, .08, { top: M, holes: s.holes }); g.ind = 0; }
      if (hb > .1) { g.L(T.plain, 0x1c1814, .5); g.box((x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, hb - .1, z1 - z0, 'nsew'); }
      const o0 = { h, dh, r, lod: L, io: 0, ii: IN, y: hb, top: s.top, c: s.dc, sq: s.sq ?? 1, art: s.art }, R = (k, a, b2, xs) => s[k] && row(a, b2, s[k], st, { ...o0, xs }); const rev = (A, m) => A.map(v => m - v).reverse();
      R('S', [x0, z1], [x1, z1], X.map(v => v - x0)); R('E', [x1, z1], [x1, z0], rev(Z, z1)); R('N', [x1, z0], [x0, z0], rev(X, x1)); R('W', [x0, z0], [x0, z1], Z.map(v => v - z0));
      if (hb > .3) for (const [A, B2, xs, k] of [[[x0, z1], [x1, z1], X, 0]]) void A, void B2, void xs, void k;
      // 緣側
      const dm = s.fe || st.fl; if (en[0]) deck([DK[0], z1, DK[2], DK[3]], hb - .02, dm, { legs: 1, st, lod: L, y0: s.ped ? s.ph ?? .18 : -.3 }); if (en[2]) deck([DK[0], DK[1], DK[2], z0], hb - .02, dm, { legs: 1, st, lod: L, y0: s.ped ? s.ph ?? .18 : -.3 }); if (en[1]) deck([x1, z0, DK[2], z1], hb - .02, dm, { legs: 1, st, lod: L, rot: 1, y0: s.ped ? s.ph ?? .18 : -.3 }); if (en[3]) deck([DK[0], z0, x0, z1], hb - .02, dm, { legs: 1, st, lod: L, rot: 1, y0: s.ped ? s.ph ?? .18 : -.3 });
      if (s.er) for (const P of s.er(DK)) koran(P, hb - .02, st, { lod: L, h: s.erh, cap: s.cap });
      if (s.ec) for (const [x, z] of s.ec(DK)) post(x, z, hb - .02, h + (s.kum || 0) * .3, r * .8, st, { sq: 1, lod: L, base: 0 });
      for (const [sd, u, w, y0 = 0, run = .32 * Math.max(1, Math.round((hb - y0) / .2)), m] of s.steps || []) { const e = [DK[3], DK[2], DK[1], DK[0]][sd]; if (sd == 0) steps(u, e + run, 3, w, run, y0, hb - .02, m || (hb > .9 ? [T.plank, 0xc8b090] : undefined)); if (sd == 2) steps(u, e - run, 1, w, run, y0, hb - .02, m); if (sd == 1) steps(e + run, u, 2, w, run, y0, hb - .02, m); if (sd == 3) steps(e - run, u, 0, w, run, y0, hb - .02, m); }
      // 內部
      if (!L) { for (const [a, b2, c, o = {}] of s.in || []) row(a, b2, c, st, { ...o0, io: IN, ii: IN, pi: IN, base: 0, ...o }); for (const [x, z, q = r] of s.cols || []) post(x, z, hb, h, q, st, { sq: s.csq ?? 0, i: IN }); for (const [q, y, m] of s.ceils || (s.ce === 0 ? [] : [[[x0, z0, x1, z1], hb + (s.hc || h) - .02, s.ce || 'board']])) { ceil(q, y, CE[m] || m); if (m == 'board') { const v = q[2] - q[0] < q[3] - q[1], n = Math.round((v ? q[3] - q[1] : q[2] - q[0]) / .62); g.L(T.beam, 0xb08c68, .8); const i0 = g.ind; g.ind = IN; for (let i = 1; i < n; i++) { const t = i / n; if (v) g.box((q[0] + q[2]) / 2, y - .035, q[1] + (q[3] - q[1]) * t, q[2] - q[0], .034, .035, 'dns'); else g.box(q[0] + (q[2] - q[0]) * t, y - .035, (q[1] + q[3]) / 2, .035, .034, q[3] - q[1], 'dew'); } g.ind = i0; } } }
      const y1 = hb + h; if (s.kum) kumi((x1 - x0) / 2, (z1 - z0) / 2, y1, s.kum, st, { lod: L, xs: X, zs: Z, io: 0, near: s.kn ?? 1 }); const yk = y1 + (s.kum || 0);
      if (s.roof) for (const q of [].concat(s.roof)) { const o = { st, wa: HW, wb: HD, lod: L, y: yk + (q.dy ?? .35), yw: yk, ...q }; g.push(q.x || 0, 0, q.z || 0, q.rot || 0); roofJ(o); g.pop(); }
      if (s.ko) { const k = s.ko; g.push(k.x || 0, 0, 0, 0); kara(k.w, k.h, k.z0, k.z1, k.y ?? yk + .3, { st, lod: L, ...k }); if (k.posts) for (const q of [-1, 1]) post(q * k.w * .36, k.z0 - .9, k.py ?? 0, (k.y ?? yk + .3) - (k.py ?? 0) - .4, r * 1.25, st, { sq: 1, lod: L }); g.pop(); }
      s.more?.(b, d, L); if (K.nav || !L) s.near?.(b, d); g.ind = 0; } }; }
// 包成 Halls 建物
export const J = (id, n, x, z, w, d, s, o = {}) => { const q = hallJ(s); return { id, n, x, z, w, d, f: 0, a: 0, P: s.P || q.P, dim: q.dim, ext: (g, b, D, lod, sg) => { K.g = g; q.make(b, D, lod); s.signs?.(sg); }, navfn: (b, D) => { const kd = K.d, kq = K.q; K.d = K.g; K.q = null; q.make(b, D, 0); K.d = kd; K.q = kq; }, at: s.at, noinfo: 0, glaze: 'grey', spec: s, ...o }; };
export const bays = (w, n) => lin(-w / 2, w / 2, n); export { lin, SU, IN, PI, at, hit, alpha, W };
