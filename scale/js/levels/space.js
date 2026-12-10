// 太空尺度：太陽系、歐特雲、鄰近恆星、銀河系、本星系群、宇宙網、可觀測宇宙
import * as THREE from 'three';
import { rng, gauss, pointsMaterial, makePoints, glowSprite, canvasTex, tempColor, clamp, smooth, fbm3 } from '../util.js';

const texCache = {};
function tex(ctx, url) {
  if (!texCache[url]) { const t = ctx.loader.load(url); t.colorSpace = THREE.SRGBColorSpace; texCache[url] = t; }
  return texCache[url];
}
function starBg(ctx, scene, intensity) {
  const t = tex(ctx, '../lightyear/tex/milkyway_2k.jpg');
  t.mapping = THREE.EquirectangularReflectionMapping;
  scene.background = t; scene.backgroundIntensity = intensity;
}
function ringLine(radius, color, opacity, center = new THREE.Vector3(), tiltX = 0, seg = 256, ecc = 0, rotY = 0) {
  const pts = [];
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    const rr = radius * (1 - ecc * ecc) / (1 + ecc * Math.cos(a));
    pts.push(new THREE.Vector3(Math.cos(a) * rr, 0, Math.sin(a) * rr).applyAxisAngle(new THREE.Vector3(1, 0, 0), tiltX).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY).add(center));
  }
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
}
function sunObject(ctx, radius) {
  const g = new THREE.Group();
  const s = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 32), new THREE.MeshBasicMaterial({ map: tex(ctx, '../lightyear/tex/sun_1k.jpg'), color: new THREE.Color(3, 2.6, 2) }));
  g.add(s);
  g.add(glowSprite(0xffd9a0, radius * 8, 1.6));
  g.add(glowSprite(0xffb060, radius * 30, 0.5));
  return g;
}
// 太小時仍然看得到的發光點（像素大小）
function markers(list, minPx = 3) {
  const P = [], C = [], S = [];
  for (const m of list) { P.push(m.p.x, m.p.y, m.p.z); const c = new THREE.Color(m.c); C.push(c.r * (m.b || 1.5), c.g * (m.b || 1.5), c.b * (m.b || 1.5)); S.push(m.s || minPx); }
  return makePoints(P, C, S, pointsMaterial({ world: false, minPx: 1, maxPx: 30, sharp: 3 }));
}
const PLANETS = [
  { n: '水星', a: 0.387, th: 110, c: 0xb5a89a, s: 3 }, { n: '金星', a: 0.723, th: 200, c: 0xf3dca0, s: 4 },
  { n: '地球', a: 1.0, th: 0, c: 0x6fa8ff, s: 4.5 }, { n: '火星', a: 1.524, th: 300, c: 0xe0703f, s: 3.5 },
  { n: '木星', a: 5.2, th: 55, c: 0xe8c79a, s: 6 }, { n: '土星', a: 9.58, th: 160, c: 0xf0dca8, s: 5.5 },
  { n: '天王星', a: 19.2, th: 250, c: 0xa8e6f0, s: 4.5 }, { n: '海王星', a: 30.07, th: 320, c: 0x5f86ff, s: 4.5 },
];
const pPos = (p, scale) => new THREE.Vector3(Math.cos(p.th * Math.PI / 180), 0, Math.sin(p.th * Math.PI / 180)).multiplyScalar(p.a * scale);

// ============ 內太陽系，單位：Gm（10 億公尺），原點是地球 ============
export function buildInner(ctx) {
  const scene = new THREE.Scene();
  starBg(ctx, scene, 0.45);
  const AU = 149.6;
  const sunP = new THREE.Vector3(-AU, 0, 0);
  const sun = sunObject(ctx, 0.696); sun.position.copy(sunP); scene.add(sun);
  const labels = [];
  const mk = [{ p: sunP, c: 0xffe2a0, s: 7, b: 3 }];
  for (const p of PLANETS) {
    const pos = pPos(p, AU).add(sunP);
    scene.add(ringLine(p.a * AU, 0x7f95c0, p.a < 2 ? 0.5 : 0.35, sunP));
    mk.push({ p: pos, c: p.c, s: p.s });
    if (p.a < 6) labels.push({ text: p.n, at: pos, sMin: p.n === '地球' ? 10.3 : 10.9, sMax: 12.7, cls: 'sm' });
  }
  scene.add(markers(mk));
  labels.push({ text: '太陽', at: sunP, sMin: 10.8, sMax: 12.7 });
  // 小行星帶
  const r = rng(13);
  const P = [], C = [], S = [];
  for (let i = 0; i < 9000; i++) {
    const a = r() * Math.PI * 2, rr = AU * (2.15 + r() * 1.15 + gauss(r) * 0.05);
    P.push(sunP.x + Math.cos(a) * rr, gauss(r) * 6, sunP.z + Math.sin(a) * rr);
    const v = 0.3 + r() * 0.3; C.push(v, v * 0.9, v * 0.8); S.push(1 + r());
  }
  scene.add(makePoints(P, C, S, pointsMaterial({ world: false, minPx: 1, maxPx: 3 })));
  labels.push({ text: '小行星帶', at: new THREE.Vector3(sunP.x, 0, sunP.z - AU * 2.8), sMin: 11.7, sMax: 12.8, cls: 'sm' });
  const focus = new THREE.Vector3();
  return {
    id: 'inner', name: '太陽系（內圈）', short: '太陽系', icon: '☀️', k: 11.6, unit: 1e9, scene, labels,
    focus: (s) => focus.copy(sunP).multiplyScalar(smooth(10.9, 11.9, s)),
    bloom: [0.8, 0.5, 0.75], exposure: 1.0,
    sizeText: '地球到太陽大約 1.5 億公里',
    body: '地球和其他行星一起繞著太陽轉。靠近太陽的是水星、金星、地球和火星，它們都是石頭做的行星。地球繞太陽一圈，就是一年。',
    fact: '太陽大到可以裝進 130 萬個地球！陽光要跑 8 分 20 秒才能到達地球。',
  };
}

// ============ 整個太陽系，單位：天文單位 AU，原點是太陽 ============
export function buildOuter(ctx) {
  const scene = new THREE.Scene();
  starBg(ctx, scene, 0.5);
  const labels = [];
  const sun = sunObject(ctx, 0.00465); scene.add(sun);
  const mk = [{ p: new THREE.Vector3(), c: 0xffe2a0, s: 8, b: 3 }];
  for (const p of PLANETS) {
    const pos = pPos(p, 1);
    scene.add(ringLine(p.a, 0x7f95c0, 0.45));
    mk.push({ p: pos, c: p.c, s: p.s });
    if (p.a > 4) labels.push({ text: p.n, at: pos, sMin: 12.3, sMax: 14.0, cls: 'sm' });
  }
  // 冥王星
  scene.add(ringLine(39.5, 0xa08f7f, 0.35, new THREE.Vector3(), 0.3, 256, 0.25, 1.9));
  const plu = new THREE.Vector3(Math.cos(1.0) * 33, 0, Math.sin(1.0) * 33).applyAxisAngle(new THREE.Vector3(1, 0, 0), 0.3).applyAxisAngle(new THREE.Vector3(0, 1, 0), 1.9);
  mk.push({ p: plu, c: 0xd8c0a8, s: 3 });
  labels.push({ text: '冥王星', at: plu, sMin: 12.8, sMax: 14.1, cls: 'sm' });
  // 古柏帶
  const r = rng(17);
  const P = [], C = [], S = [];
  for (let i = 0; i < 14000; i++) {
    const a = r() * Math.PI * 2, rr = 30 + Math.abs(gauss(r)) * 9 + r() * 12;
    P.push(Math.cos(a) * rr, gauss(r) * rr * 0.08, Math.sin(a) * rr);
    const v = 0.25 + r() * 0.35; C.push(v * 0.8, v * 0.9, v); S.push(1 + r());
  }
  scene.add(makePoints(P, C, S, pointsMaterial({ world: false, minPx: 1, maxPx: 3 })));
  labels.push({ text: '古柏帶（很多冰塊小天體）', at: new THREE.Vector3(-36, 0, 30), sMin: 12.9, sMax: 14.2, cls: 'sm' });
  // 太陽圈
  const helio = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 3.0); gl_FragColor = vec4(vec3(0.15, 0.35, 0.8) * f * 0.6, 1.0); }`,
  }));
  helio.scale.set(150, 120, 120); helio.position.set(-30, 0, 0);
  scene.add(helio);
  labels.push({ text: '太陽圈的邊界', at: new THREE.Vector3(-30, 125, 0), sMin: 13.6, sMax: 14.6, cls: 'sm' });
  const v1 = new THREE.Vector3(Math.cos(4.4), 0, Math.sin(4.4)).multiplyScalar(167 * Math.cos(0.6)).add(new THREE.Vector3(0, 167 * Math.sin(0.6), 0));
  const v2 = new THREE.Vector3(Math.cos(5.2), 0, Math.sin(5.2)).multiplyScalar(140 * Math.cos(0.55)).add(new THREE.Vector3(0, -140 * Math.sin(0.55), 0));
  mk.push({ p: v1, c: 0xffffff, s: 3, b: 2 }, { p: v2, c: 0xffffff, s: 2.5, b: 1.5 });
  labels.push({ text: '航海家 1 號（飛最遠的太空船）', at: v1, sMin: 13.5, sMax: 14.6, cls: 'sm' });
  scene.add(markers(mk));
  labels.push({ text: '太陽', at: new THREE.Vector3(), sMin: 12.5, sMax: 13.4 });
  return {
    id: 'outer', name: '整個太陽系', short: '外太陽系', icon: '🪐', k: 13.3, unit: 1.496e11, scene, labels,
    bloom: [0.8, 0.5, 0.75], exposure: 1.0,
    sizeText: '到海王星大約 45 億公里',
    body: '再往外飛，就看到巨大的木星、有漂亮光環的土星，還有天王星和海王星。最外面一圈是古柏帶，冥王星就住在那裡。',
    fact: '1977 年發射的「航海家 1 號」已經飛了快 50 年，現在離我們超過 240 億公里，是人類送得最遠的東西。',
  };
}

// 赤道座標 → xyz（y 朝天球北極）
function radec(ra, dec, d) {
  const [h, m, s] = ra.split(' ').map(Number), [dd, dm, ds] = dec.split(' ').map(Number);
  const a = (h + m / 60 + s / 3600) * 15 * Math.PI / 180;
  const sg = dec.trim().startsWith('-') ? -1 : 1;
  const b = sg * (Math.abs(dd) + dm / 60 + ds / 3600) * Math.PI / 180;
  return new THREE.Vector3(Math.cos(b) * Math.cos(a), Math.sin(b), -Math.cos(b) * Math.sin(a)).multiplyScalar(d);
}
let NEARBY = null;
async function nearby() {
  if (!NEARBY) NEARBY = (await (await fetch('../lightyear/data/nearby.json')).json()).systems;
  return NEARBY;
}

// ============ 歐特雲，單位：1000 AU ============
export async function buildOort(ctx) {
  const scene = new THREE.Scene();
  starBg(ctx, scene, 0.5);
  const labels = [];
  const r = rng(23);
  const P = [], C = [], S = [];
  for (let i = 0; i < 26000; i++) { // 內歐特雲（扁一點）
    const rr = 2 + Math.pow(r(), 0.7) * 18, a = r() * Math.PI * 2;
    const v = new THREE.Vector3(Math.cos(a) * rr, gauss(r) * rr * 0.35, Math.sin(a) * rr);
    P.push(v.x, v.y, v.z); const b = 0.18 + r() * 0.25; C.push(b * 0.8, b * 0.9, b); S.push(0.25 + r() * 0.3);
  }
  for (let i = 0; i < 30000; i++) { // 外歐特雲（球殼）
    const rr = 20 + Math.pow(r(), 0.8) * 80;
    const v = new THREE.Vector3(gauss(r), gauss(r), gauss(r)).normalize().multiplyScalar(rr);
    P.push(v.x, v.y, v.z); const b = 0.12 + r() * 0.2; C.push(b * 0.8, b * 0.9, b); S.push(0.6 + r() * 0.8);
  }
  scene.add(makePoints(P, C, S, pointsMaterial({ minPx: 1, maxPx: 3 })));
  scene.add(markers([{ p: new THREE.Vector3(), c: 0xffe2a0, s: 7, b: 3 }]));
  scene.add(glowSprite(0xffd9a0, 0.6, 0.9));
  labels.push({ text: '太陽', at: new THREE.Vector3(), sMin: 14.4, sMax: 16.4 });
  labels.push({ text: '歐特雲（彗星的老家）', at: new THREE.Vector3(55, 40, 0), sMin: 15.0, sMax: 16.9 });
  const sys = await nearby();
  const ac = sys.find((x) => x.id === 'proxima');
  const dir = radec(ac.ra, ac.dec, 1).normalize();
  const arrowP = dir.clone().multiplyScalar(140);
  labels.push({ text: '往最近的恆星：比鄰星 →', at: arrowP, sMin: 15.6, sMax: 16.9, cls: 'sm' });
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([dir.clone().multiplyScalar(105), dir.clone().multiplyScalar(250)]),
    new THREE.LineDashedMaterial({ color: 0xffd28a, dashSize: 6, gapSize: 4, transparent: true, opacity: 0.6 })).computeLineDistances());
  return {
    id: 'oort', name: '歐特雲', short: '歐特雲', icon: '☄️', k: 15.9, unit: 1.496e14, scene, labels,
    bloom: [0.7, 0.5, 0.75], exposure: 1.0,
    sizeText: '大約 2 光年寬',
    body: '太陽系的最外面，科學家認為包著一大團冰塊和彗星，叫做「歐特雲」。到這裡，整個行星的軌道已經縮成正中間的一個小點了！',
    fact: '歐特雲太遠太暗，到現在還沒有人真的看過它，是從彗星飛來的方向推算出來的。',
  };
}

// ============ 鄰近恆星（20 光年內，真實位置），單位：光年 ============
export async function buildNearby(ctx) {
  const scene = new THREE.Scene();
  starBg(ctx, scene, 0.6);
  const labels = [];
  const sys = await nearby();
  const mk = [{ p: new THREE.Vector3(), c: tempColor(5772), s: 8, b: 2.5 }];
  const stalk = [];
  const NAMES = { alphacen: '半人馬座α（最近的恆星）', sirius: '天狼星（夜空最亮）', barnard: '巴納德星', procyon: '南河三', altair: '牛郎星', tauceti: '鯨魚座τ', epseri: '波江座ε', wolf359: '沃夫 359', '61cyg': '天鵝座 61' };
  for (const s of sys) {
    const p = radec(s.ra, s.dec, s.dist);
    const st = s.stars || [];
    st.forEach((x, i) => {
      const T = x.T || 3200;
      const V = x.V ?? 10;
      const M = V - 5 * Math.log10(s.dist / 3.26156 / 10);
      const lum = Math.pow(10, -0.4 * (M - 4.83));
      const px = clamp(4.5 + 2.2 * Math.log10(lum + 1e-4), 2, 13);
      mk.push({ p: p.clone().add(new THREE.Vector3(i * 0.05, 0, 0)), c: tempColor(T), s: px, b: 2.2 });
    });
    stalk.push(p, new THREE.Vector3(p.x, 0, p.z));
    if (NAMES[s.id]) labels.push({ text: NAMES[s.id], at: p, sMin: 16.8, sMax: 18.6, cls: s.id === 'alphacen' ? '' : 'sm' });
  }
  scene.add(markers(mk));
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(stalk), new THREE.LineBasicMaterial({ color: 0x5f7fbf, transparent: true, opacity: 0.35 })));
  for (const rr of [5, 10, 15, 20]) {
    scene.add(ringLine(rr, 0x4f6fa8, 0.4));
    labels.push({ text: `${rr} 光年`, at: new THREE.Vector3(rr, 0, 0), sMin: 16.9, sMax: 18.5, cls: 'tiny' });
  }
  labels.push({ text: '太陽', at: new THREE.Vector3(), sMin: 16.7, sMax: 18.4 });
  return {
    id: 'nearby', name: '附近的恆星', short: '鄰近恆星', icon: '✨', k: 17.5, unit: 9.4607e15, scene, labels,
    bloom: [0.9, 0.5, 0.7], exposure: 1.0,
    sizeText: '大約 40 光年寬',
    body: '太陽只是一顆普通的恆星。這些是離我們 20 光年以內的真實恆星：最近的是半人馬座α，最亮的是天狼星。小紅點是比太陽小很多的「紅矮星」。',
    fact: '「1 光年」是光跑一年的距離，大約 9 兆 5 千億公里。搭最快的太空船，到最近的恆星也要好幾萬年！',
  };
}

// ============ 星系產生器 ============
function galaxyCloud(o) {
  const r = rng(o.seed);
  const P = [], C = [], S = [], D = [], DC = [], DS = [];
  const tanP = Math.tan(o.pitch);
  const arm = (rr, th) => {
    const ph = o.arms * (th - Math.log(Math.max(rr, 0.3) / o.R0) / tanP);
    return 0.5 + 0.5 * Math.cos(ph);
  };
  const warmC = new THREE.Color(1.0, 0.82, 0.6), blueC = new THREE.Color(0.65, 0.78, 1.0), pink = new THREE.Color(1.0, 0.35, 0.55);
  for (let i = 0; i < o.n;) {
    const rr = -o.h * Math.log(1 - r() * 0.995), th = r() * Math.PI * 2;
    if (rr > o.Rmax) continue;
    const a = arm(rr, th);
    const w = 0.07 + 0.93 * Math.pow(a, 4);
    if (r() > w) continue;
    i++;
    const y = gauss(r) * o.thick * (0.5 + rr / o.Rmax);
    P.push(Math.cos(th) * rr, y, Math.sin(th) * rr);
    const c = warmC.clone().lerp(blueC, Math.pow(a, 2) * smooth(0.1, 0.5, rr / o.Rmax));
    const b = (0.5 + r() * 0.8) * o.bright;
    C.push(c.r * b, c.g * b, c.b * b); S.push(o.star * (0.6 + r()));
    if (a > 0.92 && r() < 0.025) { P.push(Math.cos(th) * rr, y, Math.sin(th) * rr); C.push(pink.r * 2.5 * o.bright, pink.g * 2.5 * o.bright, pink.b * 2.5 * o.bright); S.push(o.star * 4); }
    if (o.dust && r() < 0.45) {
      const th2 = th - 0.12;
      const ad = arm(rr, th2 + 0.35);
      if (ad > 0.7 && rr > o.Rmax * 0.08) { D.push(Math.cos(th2) * rr, gauss(r) * o.thick * 0.25, Math.sin(th2) * rr); DC.push(0.06, 0.035, 0.02); DS.push(o.star * 5); }
    }
  }
  for (let i = 0; i < o.nb; i++) { // 核球與棒
    let v = new THREE.Vector3(gauss(r) * o.bar, gauss(r) * o.bulge * 0.6, gauss(r) * o.bulge * 0.7);
    if (r() < 0.45) v = new THREE.Vector3(gauss(r), gauss(r), gauss(r)).multiplyScalar(o.bulge);
    v.applyAxisAngle(new THREE.Vector3(0, 1, 0), o.barAng);
    P.push(v.x, v.y, v.z);
    const b = (0.4 + r() * 0.6) * o.bright * 0.6;
    C.push(warmC.r * b, warmC.g * b * 0.95, warmC.b * b * 0.8); S.push(o.star * (0.6 + r()));
  }
  return { P, C, S, D, DC, DS, arm };
}
function galaxyGlowTex(o, warm = 1) {
  const tanP = Math.tan(o.pitch);
  return canvasTex(512, 512, (g, w) => {
    const im = g.createImageData(w, w);
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      const X = (x / w - 0.5) * 2 * o.Rmax * 1.1, Z = (y / w - 0.5) * 2 * o.Rmax * 1.1;
      const rr = Math.hypot(X, Z), th = Math.atan2(Z, X);
      const a = 0.5 + 0.5 * Math.cos(o.arms * (th - Math.log(Math.max(rr, 0.3) / o.R0) / tanP));
      const n = 0.75 + 0.5 * fbm3(X / o.Rmax * 6, Z / o.Rmax * 6, o.seed, 3);
      const disk = Math.exp(-rr / o.h) * (0.12 + 0.88 * Math.pow(a, 3)) * n * (1 - smooth(o.Rmax * 0.8, o.Rmax * 1.05, rr)) * 1.4;
      const bul = Math.exp(-(rr * rr) / (2 * o.bulge * o.bulge)) * 1.1;
      const I = disk * 0.9 + bul;
      const i = (y * w + x) * 4;
      const t = clamp(bul / (I + 1e-6), 0, 1);
      im.data[i] = clamp(I * (150 + 105 * t) * warm, 0, 255);
      im.data[i + 1] = clamp(I * (165 + 50 * t), 0, 255);
      im.data[i + 2] = clamp(I * (215 - 80 * t) / warm, 0, 255);
      im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  });
}
function galaxyObject(o, opts = {}) {
  const grp = new THREE.Group();
  const d = galaxyCloud(o);
  const stars = makePoints(d.P, d.C, d.S, pointsMaterial({ minPx: opts.minPx ?? 0.8, maxPx: opts.maxPx ?? 4 }));
  grp.add(stars);
  if (d.D.length) {
    const dust = makePoints(d.D, d.DC, d.DS, pointsMaterial({ additive: false, minPx: 1, maxPx: 30, opacity: 0.55, sharp: 2 }));
    dust.renderOrder = 2; grp.add(dust);
  }
  const glowPlane = new THREE.Mesh(new THREE.PlaneGeometry(o.Rmax * 2.2, o.Rmax * 2.2), new THREE.MeshBasicMaterial({
    map: galaxyGlowTex(o, opts.warm || 1), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    color: new THREE.Color(1, 1, 1).multiplyScalar(opts.glow ?? 0.55) }));
  glowPlane.rotation.x = -Math.PI / 2;
  grp.add(glowPlane);
  grp.userData.stars = stars;
  return grp;
}
const MW = { seed: 3, n: 170000, nb: 15000, h: 11, R0: 4, Rmax: 55, arms: 2, pitch: 0.22, thick: 0.35, bar: 4.5, bulge: 2.2, barAng: 0.47, star: 0.12, bright: 0.85, dust: true };

// ============ 銀河系，單位：1000 光年 ============
export function buildGalaxy(ctx) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000002);
  const labels = [];
  const GC = new THREE.Vector3(8.5, 0, 25.3); // 銀河中心（太陽在原點）
  const gal = galaxyObject(MW, { glow: 0.85 });
  gal.position.copy(GC);
  gal.rotation.y = Math.atan2(-GC.x, -GC.z) + 1.2;
  scene.add(gal);
  // 太陽附近的恆星（近距離時才看得到）
  const r = rng(41);
  const P = [], C = [], S = [];
  for (let i = 0; i < 30000; i++) {
    const v = new THREE.Vector3(gauss(r), gauss(r) * 0.35, gauss(r)).multiplyScalar(i < 15000 ? 0.35 : 1.4);
    P.push(v.x, v.y, v.z);
    const c = tempColor(2800 + Math.pow(r(), 2.5) * 12000), b = 0.6 + r() * 1.4;
    C.push(c.r * b, c.g * b, c.b * b); S.push(0.6 + r() * 1.8);
  }
  const localMat = pointsMaterial({ world: false, minPx: 0.6, maxPx: 3 });
  scene.add(makePoints(P, C, S, localMat));
  scene.add(makePoints([0, 0, 0], [3, 2.6, 1.8], [7], pointsMaterial({ world: false, minPx: 1, maxPx: 10 })));
  const ring = ringLine(1.2, 0xffe08a, 0.85);
  scene.add(ring);
  labels.push({ text: '太陽系在這裡（你也在這裡！）', at: new THREE.Vector3(0, 0.3, 0), sMin: 18.7, sMax: 21.6 });
  labels.push({ text: '銀河系中心（有一個超大黑洞）', at: GC.clone().add(new THREE.Vector3(0, 2, 0)), sMin: 20.2, sMax: 21.9 });
  labels.push({ text: '旋臂', at: GC.clone().add(new THREE.Vector3(-30, 0, -14)), sMin: 20.4, sMax: 21.8, cls: 'sm' });
  // 遠方星系
  const F = [], FC = [], FS = [];
  for (let i = 0; i < 400; i++) { const v = new THREE.Vector3(gauss(r), gauss(r), gauss(r)).normalize().multiplyScalar(4000 + r() * 2000); F.push(v.x, v.y, v.z); FC.push(0.4, 0.4, 0.5); FS.push(1 + r() * 1.5); }
  scene.add(makePoints(F, FC, FS, pointsMaterial({ world: false, minPx: 1, maxPx: 3 })));
  const focus = new THREE.Vector3();
  function update({ s }) {
    localMat.uniforms.uOpacity.value = 1 - smooth(19.4, 20.2, s);
    ring.scale.setScalar(Math.max(1, Math.pow(10, s - 19.6)));
  }
  return {
    id: 'galaxy', name: '銀河系', short: '銀河系', icon: '🌌', k: 21.0, unit: 9.4607e18, scene, labels, update,
    focus: (s) => focus.copy(GC).multiplyScalar(smooth(19.8, 20.9, s)),
    bloom: [0.9, 0.6, 0.6], exposure: 1.0, farF: 4000,
    sizeText: '直徑大約 10 萬光年',
    body: '剛剛那些恆星，只是銀河系的一小角。銀河系是一個由 1000 億到 4000 億顆恆星組成的大漩渦，太陽系躲在其中一條旋臂的邊邊。晚上看到的「銀河」，就是從裡面看到的它。',
    fact: '太陽帶著我們繞銀河系中心轉一圈，要花大約 2 億 3 千萬年。上次我們在現在這個位置時，地球上才剛出現恐龍！',
  };
}

// ============ 本星系群，單位：百萬光年 ============
export function buildLocalGroup(ctx) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000002);
  const labels = [];
  const r = rng(52);
  const k = 0.001; // 千光年 → 百萬光年
  const mw = galaxyObject({ ...MW, n: 30000, nb: 4000, star: 0.25, bright: 0.07, dust: false }, { glow: 0.9, minPx: 0.6, maxPx: 2 });
  mw.scale.setScalar(k); mw.rotation.y = 1.2;
  scene.add(mw);
  const dirA = new THREE.Vector3(0.78, 0.22, -0.58).normalize();
  const m31p = dirA.clone().multiplyScalar(2.54);
  const m31 = galaxyObject({ seed: 9, n: 60000, nb: 16000, h: 14, R0: 5, Rmax: 100, arms: 2, pitch: 0.16, thick: 0.6, bar: 4, bulge: 4.5, barAng: 0, star: 0.4, bright: 0.06, dust: false }, { glow: 1.0, minPx: 0.6, maxPx: 2, warm: 1.12 });
  m31.scale.setScalar(k); m31.position.copy(m31p); m31.rotation.set(1.1, 0.4, 0.3);
  scene.add(m31);
  const m33p = m31p.clone().add(new THREE.Vector3(0.35, -0.45, 0.48));
  const m33 = galaxyObject({ seed: 12, n: 12000, nb: 2500, h: 9, R0: 3, Rmax: 30, arms: 2, pitch: 0.35, thick: 0.4, bar: 1, bulge: 1.2, barAng: 0, star: 0.3, bright: 0.08, dust: false }, { glow: 0.8, minPx: 0.6, maxPx: 2 });
  m33.scale.setScalar(k); m33.position.copy(m33p); m33.rotation.set(0.6, 0, 0.9);
  scene.add(m33);
  // 矮星系（包含大小麥哲倫星系）
  const P = [], C = [], S = [];
  const blob = (c, n, sig) => { for (let i = 0; i < n; i++) { P.push(c.x + gauss(r) * sig, c.y + gauss(r) * sig * 0.7, c.z + gauss(r) * sig); const b = 0.08 + r() * 0.12; C.push(b, b * 0.92, b * 0.85); S.push(0.0015 + r() * 0.002); } };
  const lmc = new THREE.Vector3(0.1, -0.11, 0.06), smc = new THREE.Vector3(0.13, -0.15, 0.02);
  blob(lmc, 3000, 0.005); blob(smc, 1500, 0.003);
  for (let i = 0; i < 60; i++) {
    const host = r() < 0.5 ? new THREE.Vector3() : m31p;
    blob(host.clone().add(new THREE.Vector3(gauss(r), gauss(r), gauss(r)).multiplyScalar(0.45)), 120 + Math.floor(r() * 300), 0.003 + r() * 0.004);
  }
  scene.add(makePoints(P, C, S, pointsMaterial({ minPx: 0.7, maxPx: 3 })));
  const F = [], FC = [], FS = [];
  for (let i = 0; i < 600; i++) { const v = new THREE.Vector3(gauss(r), gauss(r), gauss(r)).normalize().multiplyScalar(60 + r() * 40); F.push(v.x, v.y, v.z); FC.push(0.45, 0.42, 0.5); FS.push(1 + r() * 1.5); }
  scene.add(makePoints(F, FC, FS, pointsMaterial({ world: false, minPx: 1, maxPx: 3 })));
  labels.push({ text: '我們的銀河系', at: new THREE.Vector3(0, 0.07, 0), sMin: 21.8, sMax: 23.6 });
  labels.push({ text: '仙女座星系（250 萬光年外）', at: m31p.clone().add(new THREE.Vector3(0, 0.15, 0)), sMin: 22.3, sMax: 23.8 });
  labels.push({ text: '三角座星系', at: m33p, sMin: 22.5, sMax: 23.6, cls: 'sm' });
  labels.push({ text: '大麥哲倫星系', at: lmc, sMin: 21.9, sMax: 22.5, cls: 'sm' });
  const focus = new THREE.Vector3();
  const mid = m31p.clone().multiplyScalar(0.5);
  return {
    id: 'local', name: '本星系群', short: '本星系群', icon: '🌀', k: 22.9, unit: 9.4607e21, scene, labels,
    focus: (s) => focus.copy(mid).multiplyScalar(smooth(22.3, 23.3, s)),
    bloom: [0.9, 0.6, 0.6], exposure: 1.0, farF: 2000,
    sizeText: '大約 1000 萬光年寬',
    body: '銀河系也不孤單！它和隔壁的仙女座星系、三角座星系，還有幾十個小小的「矮星系」，組成一個大家庭，叫做「本星系群」。',
    fact: '仙女座星系正以每秒 110 公里的速度朝我們靠近，大約 45 億年後會和銀河系撞在一起，合併成一個更大的星系。',
  };
}

// ============ 宇宙網，單位：百萬光年 ============
function cosmicWeb(seed, nodes, Rdom, nPts, sizeK) {
  const r = rng(seed);
  const N = [];
  N.push(new THREE.Vector3(0, 0, 0)); N.push(new THREE.Vector3(40, 12, -32).multiplyScalar(Rdom > 500 ? 1 : Rdom / 900));
  while (N.length < nodes) { const v = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).multiplyScalar(Rdom); if (v.length() < Rdom) N.push(v); }
  const mass = N.map(() => Math.pow(r(), 3) * 3 + 0.3);
  mass[1] = 3.2;
  const edges = new Set();
  for (let i = 0; i < N.length; i++) {
    const bd = [1e30, 1e30, 1e30], bj = [-1, -1, -1];
    const xi = N[i].x, yi = N[i].y, zi = N[i].z;
    for (let j = 0; j < N.length; j++) {
      if (i === j) continue;
      const dx = N[j].x - xi, dy = N[j].y - yi, dz = N[j].z - zi, d = dx * dx + dy * dy + dz * dz;
      if (d < bd[2]) {
        if (d < bd[0]) { bd[2] = bd[1]; bj[2] = bj[1]; bd[1] = bd[0]; bj[1] = bj[0]; bd[0] = d; bj[0] = j; }
        else if (d < bd[1]) { bd[2] = bd[1]; bj[2] = bj[1]; bd[1] = d; bj[1] = j; }
        else { bd[2] = d; bj[2] = j; }
      }
    }
    for (let k = 0; k < 3; k++) edges.add(i < bj[k] ? i + ',' + bj[k] : bj[k] + ',' + i);
  }
  const E = [...edges].map((e) => e.split(',').map(Number));
  let total = 0;
  const len = E.map(([a, b]) => { const l = N[a].distanceTo(N[b]) * (mass[a] + mass[b]); total += l; return l; });
  const P = [], C = [], S = [];
  const meanL = Rdom * 2 / Math.cbrt(nodes);
  const add = (v, bright) => {
    const fade = 1 - smooth(Rdom * 0.75, Rdom, v.length());
    const t = r();
    const c = t < 0.6 ? [1.0, 0.82, 0.62] : t < 0.85 ? [0.85, 0.85, 1.0] : [1.0, 0.6, 0.45];
    const b = bright * fade * (0.5 + r() * 0.9);
    P.push(v.x, v.y, v.z); C.push(c[0] * b, c[1] * b, c[2] * b); S.push(sizeK * (0.6 + r()));
  };
  const nFil = nPts * 0.62;
  E.forEach(([a, b], i) => {
    const n = Math.round(nFil * len[i] / total);
    const A = N[a], B = N[b];
    const bend = new THREE.Vector3(gauss(r), gauss(r), gauss(r)).multiplyScalar(meanL * 0.15);
    for (let k = 0; k < n; k++) {
      const t = r();
      const p = A.clone().lerp(B, t).addScaledVector(bend, Math.sin(Math.PI * t));
      const wdt = meanL * 0.045 * (1 + 1.2 * Math.min(t, 1 - t));
      p.add(new THREE.Vector3(gauss(r), gauss(r), gauss(r)).multiplyScalar(wdt));
      add(p, 1.1);
    }
  });
  const tm = mass.reduce((a, b) => a + b, 0);
  N.forEach((c, i) => {
    const n = Math.round(nPts * 0.3 * mass[i] / tm);
    for (let k = 0; k < n; k++) add(c.clone().add(new THREE.Vector3(gauss(r), gauss(r), gauss(r)).multiplyScalar(meanL * 0.05 * Math.sqrt(mass[i]))), 1.4);
  });
  for (let k = 0; k < nPts * 0.02; k++) add(new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).multiplyScalar(Rdom), 0.35);
  return { P, C, S, N };
}
export function buildWeb(ctx) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  const labels = [];
  const w = cosmicWeb(61, 2600, 1000, 300000, 1.5);
  scene.add(makePoints(w.P, w.C, w.S, pointsMaterial({ minPx: 0.8, maxPx: 5 })));
  // 本星系群：一個小點
  scene.add(makePoints([0, 0, 0], [2, 1.8, 1.5], [3], pointsMaterial({ world: false, minPx: 1, maxPx: 6 })));
  labels.push({ text: '本星系群在這個小點裡', at: new THREE.Vector3(0, 1, 0), sMin: 23.8, sMax: 24.8 });
  labels.push({ text: '室女座星系團', at: w.N[1], sMin: 23.9, sMax: 25.0, cls: 'sm' });
  labels.push({ text: '拉尼亞凱亞超星系團（我們的大家鄉）', at: new THREE.Vector3(-90, 30, 80), sMin: 24.3, sMax: 25.2 });
  // 找一個大空洞放標籤
  let best = new THREE.Vector3(900, 0, 0), bd = 0;
  const r = rng(3);
  for (let i = 0; i < 300; i++) {
    const v = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).multiplyScalar(450);
    let m = 1e9; for (const n of w.N) m = Math.min(m, n.distanceTo(v));
    if (m > bd) { bd = m; best = v; }
  }
  labels.push({ text: '宇宙空洞（幾乎沒有星系）', at: best, sMin: 24.9, sMax: 26.0, cls: 'sm' });
  return {
    id: 'web', name: '宇宙網', short: '宇宙網', icon: '🕸️', k: 25.0, unit: 9.4607e21, scene, labels,
    bloom: [0.85, 0.6, 0.6], exposure: 1.0, farF: 400,
    sizeText: '大約 10 億光年寬',
    body: '再飛遠一點，每一個小光點都是一整個星系！數不清的星系連成一條條細絲，中間是空蕩蕩的大洞，整個宇宙就像一張巨大的蜘蛛網。',
    fact: '這張「宇宙網」是被看不見的「暗物質」拉出來的。暗物質比我們看得見的物質多 5 倍以上，但到現在還沒有人知道它是什麼。',
  };
}

// ============ 可觀測宇宙，單位：10 億光年 ============
export function buildUniverse(ctx) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  const labels = [];
  const RU = 46.5;
  const w = cosmicWeb(77, 5200, 44, 260000, 0.035);
  const web = makePoints(w.P, w.C, w.S, pointsMaterial({ minPx: 0.7, maxPx: 4, opacity: 0.9 }));
  web.renderOrder = 1;
  scene.add(web);
  // 宇宙微波背景
  const cmb = canvasTex(1024, 512, (g, W, H) => {
    const im = g.createImageData(W, H);
    const stops = [[0, [8, 20, 110]], [0.3, [40, 110, 220]], [0.5, [120, 200, 200]], [0.65, [240, 220, 90]], [0.82, [240, 120, 40]], [1, [180, 30, 20]]];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const th = (x / W) * Math.PI * 2, ph = (y / H) * Math.PI;
      const vx = Math.sin(ph) * Math.cos(th), vy = Math.cos(ph), vz = Math.sin(ph) * Math.sin(th);
      const n = clamp(0.5 + 0.55 * fbm3(vx * 7 + 3, vy * 7, vz * 7, 5) + 0.15 * fbm3(vx * 30, vy * 30, vz * 30, 2), 0, 1);
      let c = stops[0][1];
      for (let k = 1; k < stops.length; k++) if (n <= stops[k][0]) { const t = (n - stops[k - 1][0]) / (stops[k][0] - stops[k - 1][0]); c = stops[k - 1][1].map((v, j) => v + (stops[k][1][j] - v) * t); break; } else c = stops[k][1];
      const i = (y * W + x) * 4; im.data[i] = c[0]; im.data[i + 1] = c[1]; im.data[i + 2] = c[2]; im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  });
  const mk = (side, ro) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(RU, 96, 64), new THREE.ShaderMaterial({
      uniforms: { map: { value: cmb } }, side, transparent: true, depthWrite: false,
      vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){ vec3 c = texture2D(map, vUv).rgb; float f = 1.0 - abs(dot(vN, vV));
          float a = gl_FrontFacing ? 0.02 + 0.8 * pow(f, 3.0) : 0.28;
          gl_FragColor = vec4(c * (gl_FrontFacing ? 1.1 : 0.75), a); }`,
    }));
    m.renderOrder = ro;
    return m;
  };
  scene.add(mk(THREE.BackSide, 0), mk(THREE.FrontSide, 2));
  scene.add(makePoints([0, 0, 0], [3, 2.6, 2], [6], pointsMaterial({ world: false, minPx: 1, maxPx: 8 })));
  labels.push({ text: '我們在正中間', at: new THREE.Vector3(0, 0.5, 0), sMin: 25.8, sMax: 27.5 });
  labels.push({ text: '宇宙微波背景：大爆炸留下的光', at: new THREE.Vector3(0, RU * 1.02, 0), sMin: 26.3, sMax: 27.5 });
  labels.push({ text: '可觀測宇宙的邊界（465 億光年）', at: new THREE.Vector3(RU * 0.75, -RU * 0.66, 0), sMin: 26.5, sMax: 27.5, cls: 'sm' });
  return {
    id: 'universe', name: '可觀測宇宙', short: '全宇宙', icon: '🔭', k: 26.95, unit: 9.4607e24, scene, labels,
    bloom: [0.8, 0.6, 0.6], exposure: 1.0, farF: 60,
    sizeText: '直徑大約 930 億光年',
    body: '這就是我們能看到的整個宇宙！我們永遠在正中央，因為光從每個方向跑來的距離都一樣遠。最外面發光的那一層，是 138 億年前宇宙大爆炸留下的光。',
    fact: '可觀測宇宙裡大約有 2 兆個星系。從一顆夸克到整個宇宙，我們放大了大約 1 後面 45 個 0 倍！',
  };
}
