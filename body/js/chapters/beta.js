// 胰島 β 細胞與胰島素：葡萄糖 → ATP → 鉀通道關閉 → 去極化 → 鈣離子 → 胰島素分泌 → GLUT4
import { THREE, V, curve, tissue, glow, blob, varTube, tubeMesh, batch, rng, smooth, clamp, lerp, pulse } from '../util.js';
import { rbcGeometry } from './rbc.js';

const P = 36;
const ell = (cx, cy, rx, ry, deg, z = 0) => { const a = (deg * Math.PI) / 180; return V(cx + rx * Math.cos(a), cy + ry * Math.sin(a), z); };

export default {
  build({ part, renderer }) {
    renderer.localClippingEnabled = true;
    const T = THREE, root = new T.Group(), R = rng(41);
    const clip = [new T.Plane(V(0, 0, -1), 0.1)];
    const CY = -4.0, CX0 = -6, CX1 = 15;

    // ---- β 細胞 ----
    const memM = tissue(0x9cc8e0, { opacity: 0.32, side: T.DoubleSide, clip, sheen: 0.6 });
    const cell = new T.Mesh(blob(3.0, 2.6, 2.6, 0.04, 1.2, 7), memM); cell.renderOrder = 3; root.add(cell);
    part(cell, 'β 細胞的細胞膜', '細胞膜內外的電位差平時約 -70 毫伏。顏色代表膜電位：偏藍是靜止，偏橘是去極化（電位升高）。', { at: [-1.6, 2.3, -0.4] });
    const nuc = new T.Mesh(blob(0.85, 0.75, 0.75, 0.04, 1.5, 2), tissue(0x8a6ac8)); nuc.position.set(0.4, 0.9, -1.1); root.add(nuc);
    part(nuc, '細胞核', '胰島素基因只在 β 細胞裡開啟。血糖長期偏高時，β 細胞也會加速轉錄、製造更多胰島素。');
    const mito = new T.Group(); root.add(mito);
    for (const [x, y, z, r] of [[-1.3, 0.35, -0.6, 0.4], [-0.6, -0.5, -0.9, -0.5], [-1.7, -0.7, -0.5, 1.1], [-0.4, 1.0, -0.4, 0.2]]) {
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.set(r, r * 2, r); mito.add(g);
      g.add(new T.Mesh(new T.CapsuleGeometry(0.2, 0.5, 8, 16), tissue(0xe07050)));
      for (let k = -2; k <= 2; k++) { const c = new T.Mesh(new T.TorusGeometry(0.18, 0.018, 4, 16), tissue(0xf0b090)); c.rotation.x = Math.PI / 2; c.position.y = k * 0.12; g.add(c); }
    }
    part(mito, '粒線體', '葡萄糖先在細胞質分解，再進粒線體徹底氧化，產生大量 ATP。血糖越高，ATP 就越多——β 細胞就是用 ATP 的多寡來「量」血糖。', { at: [-1.3, 0.8, -0.3] });
    const golgi = new T.Group(); golgi.position.set(1.5, 0.2, -0.9); golgi.rotation.set(0.4, -0.5, 0.9); root.add(golgi);
    for (let i = 0; i < 4; i++) { const d = new T.Mesh(new T.SphereGeometry(0.6 - i * 0.04, 28, 8, 0, Math.PI * 2, 0, 0.6), tissue(0xe0a040, { side: T.DoubleSide })); d.scale.y = 0.6; d.position.y = i * 0.11; golgi.add(d); }
    part(golgi, '高基氏體', '前胰島素原在內質網摺好後送到這裡，被切成胰島素和 C 胜肽，包進分泌顆粒。');

    // 膜蛋白
    const glutP = ell(0, 0, 3.0, 2.6, 166, -0.05), katP = ell(0, 0, 3.0, 2.6, 52, -0.05), caP = ell(0, 0, 3.0, 2.6, -24, -0.05);
    const orient = (o, p) => { o.position.copy(p); o.quaternion.setFromUnitVectors(V(0, 1, 0), V(p.x / 9, p.y / 6.8, 0).normalize()); };
    const glut = new T.Group(); orient(glut, glutP); root.add(glut);
    for (const s of [-1, 1]) { const h = new T.Mesh(blob(0.22, 0.42, 0.3, 0.06, 2, s + 4), tissue(0x5aa86a, { rough: 0.5 })); h.position.x = s * 0.16; glut.add(h); }
    part(glut, 'GLUT2 葡萄糖轉運蛋白', 'β 細胞膜上的 GLUT2 運送量很大，讓細胞內的葡萄糖濃度幾乎跟著血糖同步變化。', { at: [-0.4, 0.5, 0] });
    const kat = new T.Group(); orient(kat, katP); root.add(kat);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; const c = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.6, 12), tissue(0x8a6ac8)); c.position.set(Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2); kat.add(c); }
    const katLid = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.06, 20), tissue(0xffd27a, { emissive: 0x302000 })); kat.add(katLid);
    part(kat, 'ATP 敏感性鉀通道', '平時開著，讓鉀離子（紫）漏出細胞，維持負的膜電位。ATP 增加時，ATP 結合在通道上把它關閉。治療第二型糖尿病的磺醯脲類藥物，就是直接關閉這個通道。', { at: [0.4, 0.5, 0] });
    const cac = new T.Group(); orient(cac, caP); root.add(cac);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; const c = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.6, 12), tissue(0x3a9a92)); c.position.set(Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2); cac.add(c); }
    const caLid = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.06, 20), tissue(0x9ad8d0)); cac.add(caLid);
    part(cac, '電壓門控鈣通道', '膜電位升高（去極化）到一定程度時打開，讓鈣離子（綠）湧進細胞。', { at: [0.4, 0.5, 0] });

    // ---- 微血管 ----
    const cap = new T.Mesh(varTube(curve([[CX0, CY, 0], [4, CY, 0], [CX1, CY, 0]]), 0.62, 80, 24), tissue(0xd07a78, { opacity: 0.2, side: T.DoubleSide })); cap.renderOrder = 4; root.add(cap);
    part(cap, '微血管', '胰島裡的血管特別密，讓 β 細胞能即時「嚐到」血糖，分泌的胰島素也能很快進入血液。', { at: [-4.5, CY + 0.6, 0] });
    const rbcG = rbcGeometry(0.32).rotateZ(Math.PI / 2), rbcM = tissue(0xc8181a, { coat: 0.5, rough: 0.4 });
    const RB = Array.from({ length: 16 }, (_, i) => { const m = new T.Mesh(rbcG, rbcM); root.add(m); return { m, off: i / 16, y: (R() - .5) * 0.5, z: (R() - .5) * 0.5, ph: R() * 6 }; });

    // ---- 粒子 ----
    const gluG = new T.CylinderGeometry(0.09, 0.09, 0.035, 6).rotateX(Math.PI / 2), gluM = tissue(0xf4f0d8, { emissive: 0x202010 });
    const glu = batch(gluG, gluM, 80); root.add(glu);
    part(glu, '葡萄糖', '飯後血糖上升，葡萄糖經 GLUT2 進入 β 細胞，直接送去分解產能。', { at: [-3.6, -0.6, 0] });
    const Cg = curve([[-4.8, CY + 0.2, -0.2], [-4.3, -1.6, -0.2], [-3.5, 0.6, -0.1], glutP.clone(), [-2.2, 0.55, -0.3], [-1.35, 0.35, -0.6]]);
    const atp = new T.InstancedMesh(new T.SphereGeometry(0.06, 8, 6), glow(0xffe060, 1.5), 24); atp.frustumCulled = false; root.add(atp);
    part(atp, 'ATP', '粒線體做出來的能量分子。在 β 細胞裡它同時是「血糖很高」的訊號。', { label: false });
    const Ca_ = curve([[-1.2, 0.4, -0.5], [-0.2, 1.6, -0.4], [1.0, 2.0, -0.2], katP.clone().multiplyScalar(0.92)]);
    const kIon = new T.InstancedMesh(new T.SphereGeometry(0.075, 8, 6), glow(0xb080ff, 1.5), 16); kIon.frustumCulled = false; root.add(kIon);
    const Ck = curve([[1.0, 1.4, -0.1], katP.clone().multiplyScalar(0.95), katP.clone().multiplyScalar(1.2), [2.6, 3.4, -0.1]]);
    const caIon = new T.InstancedMesh(new T.SphereGeometry(0.07, 8, 6), glow(0x80ff9a, 1.5), 22); caIon.frustumCulled = false; root.add(caIon);
    const Cc = curve([[3.9, -1.5, -0.1], caP.clone().multiplyScalar(1.15), caP.clone().multiplyScalar(0.95), [1.6, -1.0, -0.3], [0.6, -1.6, -0.4]]);
    part(caIon, '鈣離子', '湧進來的鈣離子啟動分泌顆粒上的蛋白質機器，讓顆粒與細胞膜融合。', { label: false });

    // 胰島素分泌顆粒
    const grS = batch(new T.SphereGeometry(0.16, 14, 10), tissue(0xf0e8c8, { opacity: 0.45 }), 40), grC = batch(new T.SphereGeometry(0.08, 10, 8), tissue(0x8a6a30, { rough: 0.4 }), 40);
    grS.renderOrder = 2; root.add(grS, grC);
    part(grS, '胰島素分泌顆粒', '每個 β 細胞約有 1 萬個分泌顆粒。深色的核心是結晶狀的胰島素（6 個胰島素分子和鋅組成六聚體）。', { at: [0.6, -1.4, -0.2] });
    const GR = Array.from({ length: 36 }, () => { const h = V(-1.4 + R() * 3.4, -2.0 + R() * 1.9, -1.6 + R() * 1.4); return { h, p: h.clone(), st: 0, t: 0, dock: V(h.x * 0.8, -2.42, Math.min(-0.1, h.z * 0.5)) }; });
    const GOL = golgi.position.clone();
    const ins = new T.InstancedMesh(new T.SphereGeometry(0.06, 8, 6), glow(0xffc040, 1.6), 50); ins.frustumCulled = false; root.add(ins);
    part(ins, '胰島素', '由 51 個胺基酸組成的小蛋白質激素。進入血液後半衰期只有約 5 分鐘，所以必須不斷分泌、隨血糖調整。', { label: false });
    const IN = Array.from({ length: 50 }, () => ({ on: false, p: V(), t: 0, x: 0, z: 0 }));

    // ---- 標的細胞（肌肉 / 脂肪）----
    const TX = 10.5, TY = -0.4;
    const tcell = new T.Mesh(blob(2.4, 1.9, 2.2, 0.04, 1.2, 9), tissue(0xd8a090, { opacity: 0.35, side: T.DoubleSide, clip, sheen: 0.5 })); tcell.position.set(TX, TY, 0); tcell.renderOrder = 3; root.add(tcell);
    part(tcell, '肌肉細胞', '肌肉、脂肪和肝臟是胰島素主要的作用對象。飯後約三分之二的葡萄糖由肌肉吸收，存成肝醣。', { at: [-1.6, 1.7, -0.4] });
    const recs = new T.Group(); root.add(recs); const recGlow = [];
    for (const d of [-118, -90, -62]) {
      const p = ell(TX, TY, 2.4, 1.9, d, -0.05), g = new T.Group(); orient(g, V(p.x - TX, p.y - TY, 0)); g.position.copy(p); recs.add(g);
      for (const s of [-1, 1]) { const a = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.45, 8), tissue(0x6a8ac8)); a.position.set(s * 0.12, 0.28, 0); a.rotation.z = -s * 0.3; g.add(a); }
      const k = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.4, 8), tissue(0x6a8ac8)); k.position.y = -0.25; g.add(k);
      const gl = new T.Mesh(new T.SphereGeometry(0.12, 10, 8), glow(0xffc040, 1.6, 0.9)); gl.position.y = 0.5; g.add(gl); recGlow.push(gl);
    }
    part(recs, '胰島素受體', '胰島素一抓住受體，受體內側的酵素就啟動一連串訊號，最後讓 GLUT4 移到細胞膜上。', { at: [TX, TY - 2.1, 0] });
    const g4 = batch(new T.SphereGeometry(0.2, 14, 10), tissue(0x6ac08a, { opacity: 0.7 }), 10); root.add(g4);
    part(g4, 'GLUT4 囊泡', '沒有胰島素時，GLUT4 葡萄糖轉運蛋白收在細胞內的小囊泡裡；胰島素訊號讓囊泡移動並融合到細胞膜，細胞才能大量吸收葡萄糖。運動時肌肉收縮也能讓 GLUT4 上膜。', { at: [TX - 1.0, TY + 0.4, -0.3] });
    const G4 = Array.from({ length: 9 }, (_, i) => ({ h: V(TX - 1.0 + R() * 2.0, TY - 0.6 + R() * 1.4, -1.0 + R() * 0.6), m: ell(TX, TY, 2.32, 1.84, 100 + i * 15, -0.08), k: 0 }));
    const glyco = batch(new T.SphereGeometry(0.07, 8, 6), tissue(0x6a4a2a), 60); root.add(glyco);
    part(glyco, '肝醣', '細胞把多餘的葡萄糖串成大分子「肝醣」儲存，需要時再分解。', { at: [TX + 0.6, TY - 0.2, -0.5] });
    const GLY = Array.from({ length: 60 }, () => V(TX + 0.2 + R() * 1.0, TY - 0.6 + R() * 1.0, -0.9 + R() * 0.5));
    const gluT = batch(gluG, gluM.clone(), 30); root.add(gluT);
    const GT = Array.from({ length: 30 }, (_, i) => ({ off: i / 30, j: i % 9 }));

    // ---- 胰島 ----
    const ISL = V(-12, 0, 0);
    const iso = new T.Group(); iso.position.copy(ISL); root.add(iso);
    const ib = batch(new T.SphereGeometry(0.2, 12, 9), tissue(0x8ac890), 200), ia = batch(new T.SphereGeometry(0.2, 12, 9), tissue(0xe88a7a), 120), idl = batch(new T.SphereGeometry(0.2, 12, 9), tissue(0x7a9ae0), 40);
    const ac = batch(blob(0.45, 0.38, 0.4, 0.1, 2, 5, 20), tissue(0xe8d0a8, { opacity: 0.5 }), 80);
    iso.add(ib, ia, idl, ac);
    [ib, ia, idl, ac].forEach((b) => b.begin());
    for (let i = 0; i < 320; i++) {
      const d = V(R() - .5, R() - .5, R() - .5); if (d.length() > 0.5) continue; const p = d.multiplyScalar(3.2), r = p.length();
      const x = R(); if (r > 1.15 && x < 0.55) ia.add(p); else if (x < 0.08) idl.add(p); else ib.add(p);
    }
    for (let i = 0; i < 80; i++) { const d = V(R() - .5, R() - .5, R() - .5).normalize(), r = 2.4 + R() * 1.1; if (d.z > 0.35) continue; ac.add(d.multiplyScalar(r), null, 0.8 + R() * 0.5); }
    [ib, ia, idl, ac].forEach((b) => b.end());
    iso.add(tubeMesh([[-3.2, -0.6, 0.2], [-1.2, -0.3, 0.6], [0, 0.4, 0.2], [1.2, -0.2, -0.4], [3.2, 0.5, 0]], 0.12, tissue(0xc23a3f), 60, 8));
    part(ib, 'β 細胞', '約佔胰島細胞的 60～70%，分泌胰島素，負責在血糖高時把它降下來。', { at: [-0.3, 0.6, 1.3] });
    part(ia, 'α 細胞', '約佔 20～30%，多在胰島外圍，分泌升糖素：血糖低時促使肝臟分解肝醣、放出葡萄糖。', { at: [1.4, 0.3, 0.8] });
    part(idl, 'δ 細胞', '約佔 5～10%，分泌體抑素，調節 α、β 細胞，避免分泌過頭。', { at: [-0.6, -0.9, 1.1] });
    part(ac, '外分泌腺泡', '胰臟 98% 以上的細胞是製造消化酵素的腺泡細胞；胰島只是散布其中的小島。', { at: [2.6, 1.8, -0.5] });

    const steps = [
      { title: '胰島：胰臟裡的小島', text: '胰臟大部分在製造消化液，但散布其中有約 100 萬個「胰島（蘭氏小島）」，合起來只佔胰臟的 1～2%。每個胰島由數千個細胞組成：β 細胞分泌胰島素降血糖，α 細胞分泌升糖素升血糖，兩者一推一拉，把空腹血糖穩定在約 70～100 mg/dL。',
        focus: ['β 細胞', 'α 細胞'], cam: { pos: [-12, 1.6, 12.5], target: [-12, 0, 0] } },
      { title: '葡萄糖進入，產生 ATP', text: '吃飯後血糖上升（右上角），葡萄糖經 GLUT2 轉運蛋白進入 β 細胞，在細胞質和粒線體中被分解，產生 ATP（黃色亮點）。血糖越高，細胞裡的 ATP 就越多——β 細胞就是這樣「量血糖」的。',
        focus: ['GLUT2 葡萄糖轉運蛋白', '粒線體', '葡萄糖'], cam: { pos: [-1.7, 0.6, 10], target: [-1.5, -0.2, 0] }, ph: 0.1 },
      { title: 'ATP 關上鉀通道', text: '靜止時，鉀離子（紫）不斷從「ATP 敏感性鉀通道」漏出細胞，讓膜電位維持在約 -70 毫伏。ATP 增加後會結合並關閉這個通道，鉀離子出不去，正電荷留在細胞內，膜電位開始上升（去極化）——細胞膜的顏色從藍轉橘。',
        focus: ['ATP 敏感性鉀通道', 'β 細胞的細胞膜'], cam: { pos: [1.6, 1.7, 8.4], target: [1.3, 1.3, 0] }, ph: 0.18 },
      { title: '鈣離子湧入，釋放胰島素', text: '去極化打開「電壓門控鈣通道」，鈣離子（綠）湧入細胞。鈣離子讓已經準備好的分泌顆粒移到細胞膜、與膜融合，把裡面的胰島素倒進血液（胞吐作用）。顆粒用完後，高基氏體會再包裝新的。',
        focus: ['電壓門控鈣通道', '胰島素分泌顆粒'], cam: { pos: [1.4, -1.8, 10], target: [1.2, -1.8, 0] }, ph: 0.25 },
      { title: '胰島素打開細胞的大門', text: '胰島素隨血液到達肌肉、脂肪和肝臟，與細胞膜上的胰島素受體結合。訊號傳進細胞後，原本收在囊泡裡的 GLUT4 移到細胞膜上，葡萄糖就大量進入細胞，存成肝醣或脂肪。血糖因此下降，β 細胞的 ATP 也跟著減少，分泌自然停下來——這是一個負回饋迴路。',
        focus: ['胰島素受體', 'GLUT4 囊泡', '肝醣'], cam: { pos: [10.2, 0.2, 12.5], target: [10.2, -1.4, 0] }, ph: 0.36 },
      { title: '血糖平衡與糖尿病', text: '血糖太低時，α 細胞分泌升糖素讓肝臟放出葡萄糖。第一型糖尿病是免疫系統攻擊並摧毀 β 細胞，身體幾乎不再製造胰島素，必須注射；第二型糖尿病（佔九成以上）則是細胞對胰島素反應變差（胰島素阻抗），β 細胞長期過勞後分泌也變少。空腹血糖達 126 mg/dL 以上即可能是糖尿病。',
        focus: ['β 細胞的細胞膜', '肌肉細胞'], cam: { pos: [3, 1.2, 22], target: [3, -0.8, 0] } },
    ];

    let lt = 0, G = 90, I = 0; const tmp = V(), d = new T.Object3D(), cold = new T.Color(0x9cc8e0), hot = new T.Color(0xf0a070);
    const Gat = (u) => 90 + 75 * smooth((u - 0.06) / 0.14) * (1 - smooth((u - 0.4) / 0.42));
    const pathPt = (c, k, out) => c.getPointAt(clamp(k), out);
    return {
      root, steps,
      graph: { title: '血糖（mg/dL）', min: 70, max: 180, ticks: [100, 140], value: () => G, fmt: (v) => `${Math.round(v)} mg/dL · ${v > 125 ? '飯後偏高' : v > 100 ? '回落中' : '正常'}`, color: '#ffd27a' },
      onStep(i, st) { if (st.ph != null) { lt = st.ph * P; I = clamp((Gat(st.ph) - 95) / 60); } },
      update(dt, s) {
        lt += dt; const u = (lt % P) / P;
        G = Gat(u); const gN = clamp((G - 88) / 75), atpN = smooth((Gat(u - 0.025) - 96) / 45);
        const kOpen = 1 - smooth((atpN - 0.3) / 0.35), dep = 1 - kOpen, caOpen = smooth((dep - 0.45) / 0.35);
        I += (caOpen - I) * Math.min(1, dt * 0.35);
        memM.color.copy(cold).lerp(hot, dep);
        katLid.position.y = lerp(0.36, -0.02, dep); katLid.scale.setScalar(lerp(0.6, 1, dep));
        caLid.position.y = lerp(-0.02, -0.4, caOpen); caLid.scale.setScalar(lerp(1, 0.6, caOpen));
        RB.forEach((r) => { const x = CX0 + 0.3 + (((r.off + s.t * 0.05) % 1) * (CX1 - CX0 - 0.6)); r.m.position.set(x, CY + r.y + 0.04 * Math.sin(s.t + r.ph), r.z); r.m.rotation.set(0.4 * Math.sin(s.t * 0.8 + r.ph), 0.3 * Math.sin(s.t * 0.6 + r.ph), 0); });
        // 葡萄糖：血液中 + 進入 β 細胞
        glu.begin();
        for (let i = 0; i < 40; i++) { if (i / 40 > 0.2 + 0.8 * gN) continue; const x = CX0 + 0.3 + (((i / 40 + s.t * 0.045 + (i % 3) * 0.013) % 1) * (CX1 - CX0 - 0.6)); d.rotation.set(s.t + i, i, 0); d.quaternion.setFromEuler(d.rotation); glu.add(tmp.set(x, CY + Math.sin(i * 2.3) * 0.35, Math.cos(i * 1.7) * 0.35), d.quaternion); }
        for (let i = 0; i < 24; i++) { if (i / 24 > 0.15 + 0.85 * gN) continue; const k = (s.t / 4 + i / 24) % 1; pathPt(Cg, k, tmp); tmp.z += Math.sin(i) * 0.15; d.rotation.set(s.t + i, i, 0); d.quaternion.setFromEuler(d.rotation); glu.add(tmp, d.quaternion, k > 0.92 ? (1 - k) / 0.08 : 1); }
        glu.end();
        const inst = (m, n, c, frac, per, jit) => { for (let i = 0; i < n; i++) { const k = (s.t / per + i / n) % 1; if (i / n > frac) d.scale.setScalar(0); else { pathPt(c, k, d.position); d.position.x += Math.sin(i * 3.1) * jit; d.position.z += Math.cos(i * 2.3) * jit; d.scale.setScalar(Math.min(1, k * 10, (1 - k) * 10)); } d.updateMatrix(); m.setMatrixAt(i, d.matrix); } m.instanceMatrix.needsUpdate = true; };
        inst(atp, 24, Ca_, 0.1 + 0.9 * atpN, 3, 0.12);
        inst(kIon, 16, Ck, kOpen * 0.95 + 0.02, 2.2, 0.08);
        inst(caIon, 22, Cc, caOpen, 2.0, 0.1);
        // 分泌顆粒
        grS.begin(); grC.begin();
        GR.forEach((g) => {
          if (g.st === 0 && Math.random() < caOpen * dt * 0.25) { g.st = 1; g.t = 0; }
          g.t += dt; let sc = 1, cs = 1;
          if (g.st === 1) { const k = smooth(g.t / 1.4); g.p.copy(g.h).lerp(g.dock, k); if (g.t > 1.4) { g.st = 2; g.t = 0; const f = IN.find((x) => !x.on); if (f) { f.on = true; f.t = 0; f.p.copy(g.dock); f.x = g.dock.x; f.z = g.dock.z; } } }
          else if (g.st === 2) { const k = g.t / 0.7; sc = 1 - k; cs = 0; g.p.copy(g.dock); if (k >= 1) { g.st = 3; g.t = 0; } }
          else if (g.st === 3) { const k = smooth(g.t / 2.5); g.p.copy(GOL).lerp(g.h, k); sc = cs = Math.min(1, g.t * 2); if (g.t > 2.5) { g.st = 0; g.p.copy(g.h); } }
          else g.p.set(g.h.x + 0.04 * Math.sin(s.t + g.h.x * 5), g.h.y, g.h.z);
          grS.add(g.p, null, Math.max(0.001, sc)); if (cs > 0) grC.add(g.p, null, cs);
        });
        grS.end(); grC.end();
        IN.forEach((f, i) => {
          if (f.on) { f.t += dt; if (f.t < 1.2) f.p.set(f.x, lerp(-2.45, CY + 0.2, smooth(f.t / 1.2)), lerp(f.z, 0, f.t / 1.2)); else { f.p.x += dt * 1.3; f.p.y = CY + 0.25 * Math.sin(f.t * 2 + i); }
            if (f.p.x > TX + (i % 3 - 1) * 0.7 && f.t > 1.2) { f.p.y += dt * 1.2; if (f.p.y > TY - 2.25) f.on = false; } }
          d.position.copy(f.p); d.scale.setScalar(f.on ? 1 : 0); d.updateMatrix(); ins.setMatrixAt(i, d.matrix);
        });
        ins.instanceMatrix.needsUpdate = true;
        // 標的細胞
        recGlow.forEach((g, i) => { const on = clamp(I * 1.6 - i * 0.1); g.scale.setScalar(on); g.visible = on > 0.02; });
        const f4 = smooth((I - 0.12) / 0.45);
        g4.begin(); G4.forEach((v, i) => { const want = i / 9 < f4 ? 1 : 0; v.k += (want - v.k) * Math.min(1, dt * 0.8); tmp.copy(v.h).lerp(v.m, smooth(v.k)); g4.add(tmp, null, V(1, lerp(1, 0.55, v.k), 1)); }); g4.end();
        gluT.begin(); GT.forEach((g, i) => { const v = G4[g.j]; if (v.k < 0.85 || i / 30 > 0.2 + 0.8 * gN) return; const k = (s.t / 2.5 + g.off) % 1; const out = V(v.m.x - TX, v.m.y - TY, 0).normalize();
          tmp.copy(v.m).addScaledVector(out, 0.8 * (1 - k * 2)); if (k > 0.5) tmp.copy(v.m).lerp(V(TX + 0.6, TY, -0.6), (k - 0.5) * 2); d.rotation.set(s.t + i, i, 0); d.quaternion.setFromEuler(d.rotation); gluT.add(tmp, d.quaternion, Math.min(1, (1 - k) * 6)); }); gluT.end();
        glyco.begin(); const nG = Math.round(12 + 48 * smooth((u - 0.3) / 0.35) * (1 - smooth((u - 0.92) / 0.08))); for (let i = 0; i < nG; i++) glyco.add(GLY[i]); glyco.end();
        iso.rotation.y = s.t * 0.08; mito.children.forEach((m, i) => { m.rotation.z += dt * 0.15 * (i % 2 ? 1 : -1); });
      },
    };
  },
};
