// 天體清單與每格位置更新
import {
  AU, LY, PC, R_SUN, R_EARTH, v3, vadd, vsub, vscale, vlen, vnorm, vcross, vcopy,
  planetHelio, moonGeo, smallBodyHelio, orbitPos, bodyFrame, equatorBasis, radecToWorld,
  parseRA, parseDec, latLonDir, tempToRGB, eclToWorld, equToWorld, orbitSamples, jplElements,
} from './astro.js';
import { SOLAR } from './data.js';

const D2R = Math.PI / 180;

export class World {
  constructor(nearby) {
    this.bodies = [];
    this.byId = {};
    this.systems = [];
    for (const def of SOLAR) this.add({ ...def, system: 'sol' });
    this.sun = this.byId.sun;
    this.sun.isStar = true;
    this.sun.rgb = tempToRGB(5772);
    this.systems.push({ id: 'sol', name: '太陽系', pos: v3(), soi: 1.2e5 * AU, stars: [this.sun] });
    for (const s of nearby.systems) this.addSystem(s);
    for (const b of this.bodies) b.parentBody = b.parent ? this.byId[b.parent] : null;
    // 子天體清單
    for (const b of this.bodies) { b.children = []; }
    for (const b of this.bodies) if (b.parentBody) b.parentBody.children.push(b);
    this.d = 0;
  }

  add(b) {
    b.pos = v3();
    b.vel = v3();
    b.frame = null;
    if (!b.soi) b.soi = b.type === 'craft' ? 40 : Math.max(b.R * 8, 200);
    if (b.orbit && b.orbit.kind === 'circ' && b.parent) {
      const p = this.byId[b.parent];
      if (p && p.rot && p.rot !== 'locked') b.eqBasis = equatorBasis(p.rot.ra, p.rot.dec);
      // 示意用的初始相位：由名稱算出固定值
      b.phase0 = hashAngle(b.id);
    }
    this.bodies.push(b);
    this.byId[b.id] = b;
    return b;
  }

  addSystem(s) {
    const ra = parseRA(s.ra), dec = parseDec(s.dec);
    const dir = radecToWorld(ra, dec);
    const pos = vscale(dir, s.dist * LY);
    // 天空平面的基底：n 指向觀測者的反方向（遠離太陽），north / east 在天空平面內
    const n = dir;
    const zq = equToWorld(0, 0, 1);
    let north = vsub(zq, vscale(n, zq.x * n.x + zq.y * n.y + zq.z * n.z));
    north = vnorm(vlen(north) > 1e-6 ? north : equToWorld(1, 0, 0));
    const east = vcross(n, north);
    const basis = { x: north, y: east, z: vscale(n, -1) };
    const sys = { id: s.id, name: s.name, en: s.en, info: s.info, pos, dist: s.dist, dir, basis, binary: s.binary, stars: [], planets: [] };
    const distPc = s.dist * LY / PC;
    let maxA = 0;
    s.stars.forEach((st, k) => {
      const absmag = st.V - 5 * Math.log10(distPc) + 5;
      const b = this.add({
        id: st.id, name: st.name, en: st.en, type: 'star', isStar: true, system: s.id, sysRef: sys,
        R: st.R * R_SUN, T: st.T, absmag, spect: st.spect, mass: st.mass, oblate: st.oblate || 0,
        rot: { ra: 0, dec: 90, W0: hashAngle(st.id), Wdot: st.R > 0.5 ? 14 : 40 },
        tex: 'star', color: '#fff', rgb: tempToRGB(st.T), info: st.info, sysInfo: s.info,
        facts: starFacts(st, s), compIndex: k, wide: st.wide,
      });
      sys.stars.push(b);
      if (st.wide) maxA = Math.max(maxA, st.wide.a);
    });
    if (s.binary) maxA = Math.max(maxA, s.binary.a * (1 + s.binary.e));
    (s.planets || []).forEach((p) => {
      const host = this.byId[p.star];
      const Rkm = planetRadius(p);
      maxA = Math.max(maxA, p.a);
      const b = this.add({
        id: p.id, name: p.name, en: p.en, type: 'exoplanet', parent: p.star, system: s.id, sysRef: sys,
        R: Rkm, kind: p.kind, status: p.status, aAU: p.a, Pd: p.P, massE: p.mass,
        orbit: { kind: 'exo', a: p.a * AU, P: p.P, i: 80 + (hashAngle(s.id) % 15), node: hashAngle(s.id + 'n'), phase: hashAngle(p.id) },
        rot: 'locked', proc: 'exo-' + p.kind, color: exoColor(p.kind), info: p.info,
        facts: exoFacts(p, host), seed: hashAngle(p.id),
      });
      sys.planets.push(b);
    });
    sys.soi = Math.max(maxA * 6, 60) * AU;
    for (const st of sys.stars) st.soi = sys.soi;
    for (const p of sys.planets) p.soi = Math.max(p.R * 30, p.aAU * AU * 0.15);
    this.systems.push(sys);
  }

  // d = 自 J2000 起的天數
  update(d) {
    this.d = d;
    for (const b of this.bodies) this.updateBody(b, d);
    for (const sys of this.systems) if (sys.id !== 'sol') this.updateSystem(sys, d);
    for (const b of this.bodies) if (b.type === 'exoplanet') this.updateExo(b, d);
  }

  updateBody(b, d) {
    const o = b.orbit;
    if (b.system !== 'sol') return;
    if (!o) { b.pos = v3(); }
    else if (o.kind === 'jpl') b.pos = planetHelio(o.key, d);
    else if (o.kind === 'earth') {
      const emb = planetHelio('emb', d);
      b.moonOff = moonGeo(d);
      b.pos = vsub(emb, vscale(b.moonOff, 1 / 82.30));
    } else if (o.kind === 'moon') {
      const e = this.byId.earth;
      b.pos = vadd(e.pos, e.moonOff || moonGeo(d));
    } else if (o.kind === 'small') b.pos = smallBodyHelio(o, d);
    else if (o.kind === 'circ') {
      const p = b.parentBody || this.byId[b.parent];
      const sign = o.retro ? -1 : 1;
      const M = (b.phase0 + sign * 360 * d / o.P) * D2R;
      const node = (o.nodeRate ? o.nodeRate * d : 0) + (b.phase0 * 0.37);
      const r = orbitPos(o.a, 0, o.i || 0, node, 0, M);
      const basis = b.eqBasis || equatorBasis(0, 90);
      b.pos = vadd(p.pos, vadd(vadd(vscale(basis.node, r.x), vscale(basis.node90, r.y)), vscale(basis.pole, r.z)));
      b.orbitBasis = basis;
    } else if (o.kind === 'escape') {
      const dir = radecToWorld(o.ra, o.dec);
      const yr = 2000 + d / 365.25;
      b.pos = vscale(dir, (o.d0 + o.v * (yr - 2025.0)) * AU);
    } else if (o.kind === 'l2') {
      const e = this.byId.earth;
      const u = vnorm(e.pos);
      // L2 附近的暈軌道（示意）：半徑約 80 萬公里，週期約 6 個月
      const t = d / 182.6 * 2 * Math.PI;
      const side = vnorm(vcross(u, v3(0, 1, 0)));
      const up = vcross(side, u);
      b.pos = vadd(e.pos, vadd(vscale(u, 1.5e6), vadd(vscale(side, 6e5 * Math.cos(t)), vscale(up, 3e5 * Math.sin(t)))));
    } else if (o.kind === 'surface') {
      const p = this.byId[b.parent];
      const dir = latLonDir(p.frame, o.lat, o.lon);
      b.pos = vadd(p.pos, vscale(dir, p.R + 0.002));
      b.surfaceNormal = dir;
    }
    // 自轉框架
    if (b.rot === 'locked') {
      const p = this.byId[b.parent];
      const toP = vnorm(vsub(p.pos, b.pos));
      const pole = b.orbitBasis ? b.orbitBasis.pole : (b.id === 'moon' || !p.frame ? v3(0, 1, 0) : p.frame.pole);
      // 讓本初子午線面向母星
      let m = vsub(toP, vscale(pole, toP.x * pole.x + toP.y * pole.y + toP.z * pole.z));
      m = vnorm(m);
      b.frame = { pole, m, e: vcross(pole, m) };
    } else if (b.rot) {
      b.frame = bodyFrame(b.rot.ra, b.rot.dec, b.rot.W0, b.rot.Wdot, d);
    } else if (b.type === 'craft') {
      b.frame = { pole: v3(0, 1, 0), m: v3(1, 0, 0), e: v3(0, 0, -1) };
    }
  }

  updateSystem(sys, d) {
    const B = sys.binary;
    const [A, Bs] = sys.stars;
    const yr = 2000 + d / 365.25;
    const toW = (p) => vadd(vadd(vscale(sys.basis.x, p.x), vscale(sys.basis.y, p.y)), vscale(sys.basis.z, p.z));
    if (B && Bs && !Bs.wide) {
      const M = 2 * Math.PI * (yr - B.tp) / B.P;
      const rel = orbitPos(B.a * AU, B.e, B.i, B.node, B.w, M);
      const f = B.q / (1 + B.q);
      A.pos = vadd(sys.pos, toW(vscale(rel, -f)));
      Bs.pos = vadd(sys.pos, toW(vscale(rel, 1 - f)));
    } else if (A) {
      A.pos = vcopy(v3(), sys.pos);
    }
    for (const st of sys.stars) {
      if (st.wide) {
        const w = st.wide;
        const M = 2 * Math.PI * (w.phase + (yr - 2000) / w.P);
        const r = orbitPos(w.a * AU, 0, 30, 40, 0, M);
        st.pos = vadd(sys.pos, toW(r));
      }
      st.frame = bodyFrame(st.rot.ra, st.rot.dec, st.rot.W0, st.rot.Wdot, d);
    }
  }

  updateExo(b, d) {
    const host = this.byId[b.parent];
    const o = b.orbit;
    const M = (o.phase + 360 * d / o.P) * D2R;
    const r = orbitPos(o.a, 0, o.i, o.node, 0, M);
    const s = b.sysRef.basis;
    b.pos = vadd(host.pos, vadd(vadd(vscale(s.x, r.x), vscale(s.y, r.y)), vscale(s.z, r.z)));
    const toP = vnorm(vsub(host.pos, b.pos));
    const pole = vnorm(vadd(vadd(vscale(s.x, 0), vscale(s.y, 0)), vscale(s.z, 1)));
    let m = vnorm(vsub(toP, vscale(pole, toP.x * pole.x + toP.y * pole.y + toP.z * pole.z)));
    b.frame = { pole, m, e: vcross(pole, m) };
  }

  // 軌道線的取樣點（相對於中心天體），以及中心天體
  orbitPath(b) {
    const o = b.orbit;
    if (!o) return null;
    if (o.kind === 'jpl' || o.kind === 'earth') {
      const el = jplElements(o.kind === 'earth' ? 'emb' : o.key, this.d);
      return { center: this.sun, pts: orbitSamples(el.a * AU, el.e, el.i, el.node, el.argp, 360).map((p) => eclToWorld(p.x, p.y, p.z)) };
    }
    if (o.kind === 'small') {
      return { center: this.sun, pts: orbitSamples(o.a * AU, o.e, o.i, o.node, o.argp, o.e > 0.8 ? 720 : 360).map((p) => eclToWorld(p.x, p.y, p.z)) };
    }
    if (o.kind === 'moon') {
      // 以目前的距離畫一個近似圓，在月球的軌道面上
      const e = this.byId.earth;
      const r = vsub(b.pos, e.pos);
      const n = vnorm(vcross(r, v3(0, 1, 0.0001)));
      const pole = vnorm(vcross(n, r));
      const R = vlen(r);
      const u = vnorm(r), w = vcross(pole, u);
      const pts = [];
      for (let k = 0; k <= 180; k++) { const t = k / 180 * 2 * Math.PI; pts.push(vadd(vscale(u, R * Math.cos(t)), vscale(w, R * Math.sin(t)))); }
      return { center: e, pts, dynamic: true };
    }
    if (o.kind === 'circ') {
      const basis = b.orbitBasis || b.eqBasis || equatorBasis(0, 90);
      const node = (o.nodeRate ? o.nodeRate * this.d : 0) + (b.phase0 * 0.37);
      const pts = orbitSamples(o.a, 0, o.i || 0, node, 0, 128).map((r) => vadd(vadd(vscale(basis.node, r.x), vscale(basis.node90, r.y)), vscale(basis.pole, r.z)));
      return { center: this.byId[b.parent], pts, dynamic: !!o.nodeRate };
    }
    if (o.kind === 'exo') {
      const s = b.sysRef.basis;
      const pts = orbitSamples(o.a, 0, o.i, o.node, 0, 128).map((r) => vadd(vadd(vscale(s.x, r.x), vscale(s.y, r.y)), vscale(s.z, r.z)));
      return { center: this.byId[b.parent], pts };
    }
    return null;
  }
}

export function hashAngle(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 36000) / 100;
}

function planetRadius(p) {
  const m = p.mass;
  if (p.kind === 'gas') return 71492 * (m > 300 ? 1.1 : 1.0);
  if (p.kind === 'neptune') return R_EARTH * Math.min(4, 1.2 * Math.pow(m, 0.45));
  return R_EARTH * Math.pow(m, 0.28);
}

function exoColor(kind) {
  return { rocky: '#c98f6a', super: '#b9a08a', neptune: '#7fb0e0', gas: '#d9b88a' }[kind] || '#aaa';
}

function starFacts(st, s) {
  const L = st.R * st.R * Math.pow(st.T / 5772, 4);
  const f = {
    光譜型: st.spect,
    距離: `${s.dist} 光年`,
    半徑: `太陽的 ${st.R < 0.05 ? st.R.toFixed(4) : st.R.toFixed(2)} 倍（${Math.round(st.R * 695700 * 2).toLocaleString('zh-TW')} 公里寬）`,
    表面溫度: `${Math.round(st.T - 273).toLocaleString('zh-TW')}°C`,
    亮度: L < 0.01 ? `太陽的 ${L.toExponential(1).replace('e-', ' × 10^-')}` : `太陽的 ${L < 1 ? L.toFixed(3) : L.toFixed(1)} 倍`,
    從地球看: `${st.V} 等${st.V <= 6 ? '（肉眼可見）' : '（需要望遠鏡）'}`,
  };
  if (st.mass) f.質量 = `太陽的 ${st.mass} 倍`;
  return f;
}

function exoFacts(p, host) {
  const kindName = { rocky: '岩石行星', super: '超級地球', neptune: '海王星型行星', gas: '氣體巨行星' }[p.kind];
  const f = {
    類型: kindName,
    狀態: p.status === 'confirmed' ? '已確認' : '候選（尚未確認）',
    質量: p.mass > 100 ? `至少 ${(p.mass / 317.8).toFixed(2)} 個木星` : `至少 ${p.mass} 個地球`,
    軌道半徑: `${p.a} AU`,
    一年: p.P > 730 ? `${(p.P / 365.25).toFixed(1)} 年` : `${p.P} 天`,
  };
  if (host) {
    const L = (host.R / R_SUN) ** 2 * (host.T / 5772) ** 4;
    const flux = L / (p.a * p.a);
    f.接收的光 = `地球的 ${flux < 0.1 ? flux.toFixed(3) : flux.toFixed(2)} 倍`;
  }
  f.外觀 = '藝術想像（我們還看不到它的樣子）';
  return f;
}
