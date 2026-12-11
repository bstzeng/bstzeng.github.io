// 白血球與免疫：滾動、黏附、穿出血管、趨化、吞噬、抗體
import { THREE, V, curve, tissue, glow, blob, varTube, tubeMesh, batch, rng, smooth, clamp, lerp, pulse } from '../util.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rbcGeometry } from './rbc.js';

const P = 30; // 一次完整出動的秒數

const SPEC = {
  neut: { r: 0.6, cyto: 0xf2e4ee, nuc: 0x6a4aa0, gran: 0xf0c8dc, gn: 34, gs: 0.03, lobes: [[-0.26, 0.08, 0], [0, -0.06, 0.06], [0.26, 0.1, -0.02]], lr: 0.17 },
  lymph: { r: 0.45, cyto: 0xbcd0f0, nuc: 0x3a2a7a, gn: 0, lobes: [[0.04, 0.02, 0]], lr: 0.35 },
  mono: { r: 0.75, cyto: 0xd4d8e6, nuc: 0x6a4a9a, gran: 0xe0d0e8, gn: 14, gs: 0.03, kidney: true },
  eos: { r: 0.62, cyto: 0xf2dce0, nuc: 0x6a4aa0, gran: 0xf07050, gn: 70, gs: 0.05, lobes: [[-0.2, 0.05, 0], [0.2, 0.05, 0]], lr: 0.19 },
  baso: { r: 0.55, cyto: 0xe6def0, nuc: 0x5a4aa0, gran: 0x3a2a8a, gn: 56, gs: 0.06, lobes: [[-0.16, 0, 0], [0.16, 0.04, 0]], lr: 0.17 },
};

function makeWBC(kind, seed) {
  const T = THREE, s = SPEC[kind], R = rng(seed), g = new T.Group();
  const body = new T.Mesh(blob(s.r, s.r, s.r, 0.12, 3, seed), tissue(s.cyto, { opacity: 0.55, sheen: 0.8 }));
  body.renderOrder = 3; g.add(body);
  const nm = tissue(s.nuc, { rough: 0.5 }); nm.transparent = true;
  if (s.kidney) { const k = new T.Mesh(new T.TorusGeometry(0.28, 0.17, 14, 28, 4.2), nm); k.rotation.z = -0.5; g.add(k); }
  else {
    s.lobes.forEach((p, i) => { const m = new T.Mesh(blob(s.lr, s.lr * 0.85, s.lr * 0.9, 0.08, 3, seed + i), nm); m.position.set(...p); g.add(m); });
    for (let i = 0; i < s.lobes.length - 1; i++) g.add(tubeMesh([s.lobes[i], s.lobes[i + 1]], 0.04, nm, 4, 6));
  }
  if (s.gn) {
    const gr = new T.InstancedMesh(new T.SphereGeometry(s.gs, 6, 5), tissue(s.gran, { rough: 0.4 }), s.gn); const d = new T.Object3D();
    for (let i = 0; i < s.gn; i++) { d.position.set(R() - .5, R() - .5, R() - .5).normalize().multiplyScalar(s.r * (0.45 + R() * 0.4)); d.updateMatrix(); gr.setMatrixAt(i, d.matrix); }
    g.add(gr);
  }
  return { g, mats: [body.material, nm] };
}

export default {
  build({ part }) {
    const T = THREE, root = new T.Group(), R = rng(21);
    const VY = 2.2, VR = 1.2, X0 = -9.6, X1 = 4.2, GX = -1.5;

    // ---- 血管 ----
    const ves = new T.Mesh(varTube(curve([[X0, VY, 0], [0, VY, 0], [X1, VY, 0]]), VR, 60, 32), tissue(0xd07a78, { opacity: 0.16, side: T.DoubleSide, sheen: 0.6 }));
    ves.renderOrder = 4; root.add(ves);
    part(ves, '微血管後小靜脈', '白血球多半從微血管下游的小靜脈離開血液。這裡血流較慢、管壁較薄，發炎時內皮細胞會長出黏附分子。', { at: [-6.5, VY + VR, 0] });
    const tiles = [];
    for (let x = -1.075 - 0.85 * 9; x < X1 - 0.3; x += 0.85) for (const th of [-0.8, -0.4, 0, 0.4, 0.8]) tiles.push({ x, th, q: new T.Quaternion().setFromEuler(new T.Euler(-th, 0, 0)) });
    const endo = batch(blob(0.42, 0.05, 0.3, 0.1, 2, 3, 24), tissue(0xe0a0a6, { opacity: 0.6, sheen: 0.5 }), tiles.length); endo.renderOrder = 2; root.add(endo);
    part(endo, '內皮細胞', '血管內壁的一層扁平細胞。發炎訊號讓它們表面長出「選擇素」（黃點），並讓細胞之間的接合變鬆，白血球才抓得住、擠得過去。', { at: [-4.2, VY - VR, 0.5] });
    const sel = []; tiles.forEach((t) => { if (t.x > -7 && t.x < 0 && Math.abs(t.th) < 0.5) for (let k = 0; k < 3; k++) sel.push(V(t.x + (k - 1) * 0.25, VY - (VR - 0.1) * Math.cos(t.th), (VR - 0.1) * Math.sin(t.th) + (R() - .5) * 0.2)); });
    const selM = new T.InstancedMesh(new T.SphereGeometry(0.035, 6, 5), glow(0xffd27a, 1.4), sel.length); const dd = new T.Object3D();
    sel.forEach((p, i) => { dd.position.copy(p); dd.updateMatrix(); selM.setMatrixAt(i, dd.matrix); }); root.add(selM);

    // 紅血球
    const rbcG = rbcGeometry(0.4).rotateZ(Math.PI / 2), rbcM = tissue(0xc8181a, { coat: 0.5, rough: 0.4 });
    const RB = Array.from({ length: 14 }, (_, i) => { const m = new T.Mesh(rbcG, rbcM); root.add(m); return { m, off: i / 14, y: (R() - .5) * 1.1, z: (R() - .5) * 1.1, ph: R() * 6 }; });
    part(RB[0].m, '紅血球', '血液裡最多的細胞，約是白血球的 500～1000 倍。', { label: false });

    // ---- 組織 ----
    const tis = new T.Group(); root.add(tis);
    const colM = tissue(0xeadcc0, { opacity: 0.45 });
    for (let i = 0; i < 11; i++) {
      const y = -0.3 - R() * 3.1, z = -0.5 - R() * 1.5, pts = [];
      for (let k = 0; k <= 6; k++) pts.push([X0 + 0.6 + k * 2.2, y + Math.sin(k * 1.7 + i) * 0.25, z + Math.cos(k + i) * 0.3]);
      tis.add(tubeMesh(pts, 0.035, colM, 60, 5));
    }
    const fibM = tissue(0xd8b8a8, { opacity: 0.8 });
    for (const [x, y, z] of [[-7.5, -1.2, -0.6], [-5.2, -2.6, -0.4], [-3.6, -0.9, -0.8], [0.4, -2.9, -0.9], [-6.5, -3.2, -0.5], [4.6, -0.6, -1.0]]) {
      const m = new T.Mesh(blob(0.7, 0.16, 0.22, 0.1, 2, x), fibM); m.position.set(x, y, z); m.rotation.z = R() - .5; tis.add(m);
    }
    part(tis, '結締組織', '血管外的組織，由膠原纖維（米色）和纖維母細胞構成。細菌從傷口進入後就在這裡繁殖。', { at: [-5.2, -2.4, 0.4] });

    // ---- 細菌 ----
    const bacG = new T.CapsuleGeometry(0.11, 0.3, 6, 12);
    const bacOrig = [[2.62, -1.78, 0.32], [2.82, -1.98, 0.02], [2.62, -2.16, 0.36], [2.95, -1.72, -0.22], [3.4, -2.3, 0.1], [3.25, -2.62, -0.3], [3.65, -1.95, -0.1]].map((p) => V(...p));
    const bacs = new T.Group(); root.add(bacs);
    const BA = bacOrig.map((p, i) => { const m = new T.Mesh(bacG, tissue(0x7cc35a, { rough: 0.5, coat: 0.5 })); m.position.copy(p); m.rotation.set(R() * 3, R() * 3, R() * 3); bacs.add(m); return { m, p, r: m.rotation.clone() }; });
    part(bacs, '細菌', '例如金黃色葡萄球菌或大腸桿菌。它們分泌的分子和被破壞的組織都會釋放「趨化訊號」，等於替白血球指路。', { at: [3.2, -1.6, 0] });
    const B0 = V(3.0, -2.1, 0);
    const chem = new T.InstancedMesh(new T.SphereGeometry(0.045, 6, 5), glow(0xc78cff, 1.5), 46); chem.frustumCulled = false; root.add(chem);
    const CH = Array.from({ length: 46 }, () => ({ t: R() * 5, d: V(-1.2 + R() * 1.5, 0.3 + R() * 0.9, (R() - .5) * 0.8).normalize() }));
    part(chem, '趨化訊號', '細菌成分、補體片段和組織細胞放出的趨化激素。越靠近感染處濃度越高，白血球就沿著濃度梯度前進。', { label: false });

    // ---- 主角：嗜中性球 ----
    const heroO = new T.Group(), heroI = new T.Group(); heroO.add(heroI); root.add(heroO);
    const hw = makeWBC('neut', 5); heroI.add(hw.g);
    const heroMats = hw.mats.map((m) => ({ m, o: m.opacity }));
    const lyso = new T.InstancedMesh(new T.SphereGeometry(0.06, 8, 6), glow(0xffa0d0, 1.3), 8); lyso.frustumCulled = false; root.add(lyso);
    const lysoOff = Array.from({ length: 8 }, () => V(R() - .5, R() - .5, R() - .5).normalize().multiplyScalar(0.45));
    part(heroO, '嗜中性球', '最常見的白血球，也是最早趕到感染處的「快速反應部隊」。細胞核分成 3～5 葉，讓它能把自己擠細穿過血管縫隙。', { at: [0, 0, 0] });
    const contact = new T.Mesh(new T.SphereGeometry(0.09, 10, 8), glow(0xffd27a, 1.6)); root.add(contact);
    const C1 = curve([[GX, 0.15, 0], [-0.9, -0.7, 0.25], [0.4, -1.2, 0.3], [1.4, -1.45, 0.2], [2.0, -1.6, 0.15]]);
    const HE = V(2.62, -1.92, 0.16);
    const eatOff = [V(-0.18, 0.12, 0.1), V(0.16, -0.05, -0.12), V(-0.06, -0.18, 0.08), V(0.12, 0.17, -0.05)];
    const hs = { p: V(), s: V(1, 1, 1), rz: 0 };
    const heroAt = (u) => {
      const p = hs.p, s = hs.s; const roll = -(GX + 5.5) / 0.6;
      if (u < 0.12) { const k = u / 0.12; p.set(lerp(-8.6, -5.5, k), lerp(VY, 1.62, smooth((k - 0.4) / 0.6)), 0); s.set(1, 1, 1); hs.rz = 0; }
      else if (u < 0.28) { const k = (u - 0.12) / 0.16, x = lerp(-5.5, GX, 1 - (1 - k) ** 2); p.set(x, 1.62, 0); s.set(1, 1, 1); hs.rz = -(x + 5.5) / 0.6; }
      else if (u < 0.36) { const k = smooth((u - 0.28) / 0.08); p.set(GX, lerp(1.62, 1.44, k), 0); s.set(lerp(1, 1.28, k), lerp(1, 0.7, k), lerp(1, 1.15, k)); hs.rz = roll; }
      else if (u < 0.5) { const k = (u - 0.36) / 0.14, sq = pulse(k, 0.15, 0.85); p.set(GX, lerp(1.44, 0.15, smooth(k)), 0); s.set(lerp(1.28, 1.25, k) - 0.62 * sq, lerp(0.7, 0.8, k) + 0.85 * sq, lerp(1.15, 1.05, k) - 0.35 * sq); hs.rz = roll; }
      else if (u < 0.68) { const k = (u - 0.5) / 0.18; C1.getPointAt(smooth(k), p); s.set(1.3 + 0.12 * Math.sin(k * 28), 0.8, 1.05); hs.rz = roll; }
      else if (u < 0.84) { const k = smooth((u - 0.68) / 0.12); p.copy(C1.getPointAt(1)).lerp(HE, k); const b = 1.15 + 0.15 * k; s.set(lerp(1.3, b, k), lerp(0.8, b, k), lerp(1.05, b, k)); hs.rz = roll; }
      else { p.copy(HE); s.setScalar(1.3); hs.rz = roll; }
      return hs;
    };

    // ---- 白血球家族 ----
    const LX = 9.2, LY = 1.6;
    const fam = [
      ['neut', '嗜中性球（50～70%）', '最多的白血球，最早趕到感染處的吞噬細胞。細胞核分 3～5 葉，壽命只有約 1 天；膿主要就是死掉的嗜中性球。'],
      ['lymph', '淋巴球（20～40%）', '包括 B 細胞（製造抗體）、T 細胞（指揮免疫、殺死被感染的細胞）和自然殺手細胞。細胞核又大又圓，幾乎塞滿整個細胞。'],
      ['mono', '單核球（2～8%）', '最大的白血球，細胞核呈腎形。離開血管後變成巨噬細胞，吞噬病原和死細胞，還會把敵人的碎片「展示」給 T 細胞看。'],
      ['eos', '嗜酸性球（1～4%）', '顆粒被染成橘紅色，專門對付寄生蟲，也參與過敏和氣喘。'],
      ['baso', '嗜鹼性球（< 1%）', '最少的白血球，深藍紫色顆粒裡含組織胺和肝素，參與過敏反應。'],
    ];
    const famG = fam.map(([k, name, desc], i) => { const w = makeWBC(k, 30 + i); w.g.position.set(LX + i * 1.8, LY, 0); root.add(w.g); part(w.g, name, desc); return w.g; });

    // ---- 抗體 ----
    const PC = V(10.6, -2.6, 0), BQ = V(15.0, -2.6, 0);
    const pc = new T.Group(); pc.position.copy(PC); root.add(pc);
    pc.add(new T.Mesh(blob(0.85, 0.7, 0.7, 0.06, 2, 11), tissue(0xbcd0f0, { opacity: 0.6, sheen: 0.7 })));
    const pn = new T.Mesh(new T.SphereGeometry(0.3, 20, 16), tissue(0x3a2a7a)); pn.position.set(-0.4, 0.05, 0); pc.add(pn);
    for (let i = 0; i < 5; i++) { const er = new T.Mesh(new T.TorusGeometry(0.3 + i * 0.07, 0.022, 6, 32, 2.4), tissue(0x6a8ac8)); er.position.set(-0.3, 0, 0); er.rotation.z = -1.2; pc.add(er); }
    part(pc, '漿細胞（B 細胞）', 'B 細胞認出特定病原、得到 T 細胞的幫助後，會大量增殖並變成漿細胞。它的細胞質塞滿粗糙內質網，每秒可以分泌約 2,000 個抗體。');
    const tq = new T.Group(); root.add(tq); const tqb = [];
    for (const [x, y, z] of [[-0.3, 0.25, 0], [0.25, -0.1, 0.2], [0, -0.35, -0.25]]) { const m = new T.Mesh(bacG, tissue(0x7cc35a, { rough: 0.5 })); m.position.set(BQ.x + x, BQ.y + y, BQ.z + z); m.rotation.set(R() * 3, R() * 3, R() * 3); tq.add(m); tqb.push(m); }
    part(tq, '被標記的細菌', '抗體黏滿表面的細菌：毒素和入侵用的分子被擋住，吞噬細胞也更容易抓住它（稱為「調理作用」），還能啟動補體在細菌膜上打洞。');
    const yParts = [new T.CylinderGeometry(0.022, 0.022, 0.16, 6).translate(0, -0.08, 0),
      new T.CylinderGeometry(0.022, 0.022, 0.16, 6).translate(0, 0.08, 0).rotateZ(0.6), new T.CylinderGeometry(0.022, 0.022, 0.16, 6).translate(0, 0.08, 0).rotateZ(-0.6)];
    const abM = batch(mergeGeometries(yParts), tissue(0xffd27a, { emissive: 0x4a3000 }), 24); root.add(abM);
    part(abM, '抗體', 'Y 字形的蛋白質，兩隻手臂的尖端形狀各不相同，只會抓住特定病原表面的特定分子（抗原）。人體能製造上億種不同的抗體。', { at: [12.8, -2.0, 0] });
    const AB = Array.from({ length: 24 }, (_, i) => {
      const b = tqb[i % 3], n = V(R() - .5, R() - .5, R() - .5).normalize();
      return { off: i / 24, a: PC.clone().add(V(0.8, (R() - .5) * 0.9, (R() - .5) * 0.9)), b: b.position.clone().addScaledVector(n, 0.38), n };
    });

    const steps = [
      { title: '白血球家族', text: '每微升血液裡約有 4,000～10,000 個白血球，數量只有紅血球的千分之一左右，卻是身體的防衛部隊。它們都由骨髓裡的造血幹細胞產生，分成五種，括號裡是各自約佔白血球的比例。點擊每一顆看它的專長。',
        focus: fam.map((f) => f[1]), cam: { pos: [12.8, 2.2, 9], target: [12.8, 1.1, 0] } },
      { title: '發出警報、開始滾動', text: '細菌從傷口侵入組織（右下綠色）。組織裡的巨噬細胞和受損細胞放出發炎訊號，讓附近小靜脈的內皮細胞表面長出「選擇素」（黃點）。原本隨血流快速漂過的嗜中性球被選擇素輕輕黏住又放開，於是沿著管壁「滾動」、慢慢減速。',
        focus: ['嗜中性球', '內皮細胞'], cam: { pos: [-4, 2.4, 7.8], target: [-4, 1.4, 0] }, ph: 0.06 },
      { title: '黏附與穿出血管', text: '趨化訊號活化了嗜中性球表面的「整合素」（青色），讓它牢牢黏在內皮上、停下來並攤平。接著它把自己擠細，從兩個內皮細胞之間的縫隙鑽出血管——這叫「血球滲出」。發炎處會紅、腫、熱、痛，就是因為血管擴張、管壁變得容易滲漏。',
        focus: ['嗜中性球', '內皮細胞'], cam: { pos: [-1.0, 1.6, 7.6], target: [-1.5, 0.9, 0] }, ph: 0.27 },
      { title: '循著訊號追蹤', text: '細菌和受傷組織不斷放出化學訊號（紫色點），越靠近源頭濃度越高。嗜中性球的前端伸出偽足、後端收縮，沿著濃度上升的方向爬行，這叫「趨化作用」。它在組織中每分鐘大約可以前進 10～20 微米。',
        focus: ['嗜中性球', '細菌'], cam: { pos: [0.6, 0.2, 9], target: [0.6, -0.7, 0] }, ph: 0.49 },
      { title: '吞噬與消化', text: '找到細菌後，嗜中性球伸出偽足把細菌包起來吞進細胞，形成「吞噬體」。細胞內的顆粒（粉紅亮點）和吞噬體融合，倒進消化酵素與活性氧，把細菌分解。一個嗜中性球可吞下 5～20 個細菌，之後自己也會死去。右上角是細菌數量。',
        focus: ['嗜中性球', '細菌'], cam: { pos: [2.4, -0.9, 5.6], target: [2.6, -1.8, 0] }, ph: 0.66 },
      { title: '抗體：精準的標記', text: '淋巴球裡的 B 細胞認出特定病原後，會增殖並變成「漿細胞」，大量分泌 Y 字形的抗體。抗體用手臂尖端抓住病原表面的特定分子，讓它失去作用，也像貼上標籤，讓吞噬細胞更容易吃掉它。部分 B、T 細胞會變成「記憶細胞」，下次遇到同樣的病原就能更快反應——疫苗就是利用這個原理。',
        focus: ['漿細胞（B 細胞）', '抗體', '被標記的細菌'], cam: { pos: [12.8, -1.6, 7.4], target: [12.8, -2.6, 0] } },
    ];

    let lt = 0, alive = 7; const Q = new T.Quaternion(), UP = V(0, 1, 0), tmp = V(), col = new T.Color(), brown = new T.Color(0x8a6a3a), green = new T.Color(0x7cc35a);
    return {
      root, steps,
      graph: { title: '感染處的細菌數量', min: 0, max: 8, ticks: [3, 7], value: () => alive, fmt: (v) => `${Math.round(v)} 隻細菌`, color: '#7cc35a' },
      onStep(i, st) { if (st.ph != null) lt = st.ph * P; },
      update(dt, s) {
        lt += dt; const u = (lt % P) / P;
        RB.forEach((r) => { const x = X0 + 0.3 + (((r.off + s.t * 0.09) % 1) * (X1 - X0 - 0.6)); r.m.position.set(x, VY + r.y + 0.08 * Math.sin(s.t + r.ph), r.z); r.m.rotation.set(0.4 * Math.sin(s.t * 0.8 + r.ph), 0.3 * Math.sin(s.t * 0.6 + r.ph), 0); });
        // 內皮縫隙
        const gap = pulse(u, 0.33, 0.52); endo.begin();
        tiles.forEach((t) => { let x = t.x; if (t.th === 0 && Math.abs(t.x - GX) < 0.5) x += Math.sign(t.x - GX) * 0.24 * gap;
          endo.add(tmp.set(x, VY - (VR - 0.04) * Math.cos(t.th), (VR - 0.04) * Math.sin(t.th)), t.q); });
        endo.end();
        // 主角
        const h = heroAt(u); heroO.position.copy(h.p); heroO.scale.copy(h.s); heroI.rotation.set(0.2 * Math.sin(s.t * 1.3), 0.3 * Math.sin(s.t * 0.9), h.rz);
        const fade = Math.min(smooth(u / 0.03), 1 - smooth((u - 0.95) / 0.05)); heroMats.forEach((o) => { o.m.opacity = o.o * fade; o.m.depthWrite = fade > 0.99 && o.o >= 1; });
        contact.visible = u > 0.13 && u < 0.4; contact.position.set(h.p.x, h.p.y - 0.58 * h.s.y, 0); contact.material.color.set(u < 0.28 ? 0xffd27a : 0x5fd4c4).multiplyScalar(1.6); contact.scale.set(1.4, 0.6, 1.4);
        // 細菌
        alive = 3;
        BA.forEach((b, j) => {
          b.m.rotation.set(b.r.x + Math.sin(s.t + j) * 0.2, b.r.y + s.t * 0.15, b.r.z);
          if (j < 4) {
            const e = smooth((u - 0.7 - j * 0.025) / 0.08), dg = smooth((u - 0.87 - j * 0.02) / 0.07), born = smooth(u / 0.05);
            b.m.position.copy(b.p).lerp(tmp.copy(h.p).addScaledVector(eatOff[j], 1), e);
            b.m.scale.setScalar(u < 0.05 ? born : 1 - dg); b.m.material.color.copy(green).lerp(brown, smooth((u - 0.8) / 0.08));
            alive += u < 0.05 ? born : 1 - dg;
          } else { b.m.position.set(b.p.x + Math.sin(s.t * 0.7 + j) * 0.03, b.p.y, b.p.z); }
        });
        // 溶體顆粒融合
        lyso.visible = u > 0.78 && u < 0.97; const d = new T.Object3D();
        lysoOff.forEach((o, i) => { const k = smooth((u - 0.8) / 0.08); d.position.copy(h.p).addScaledVector(o, 1 - 0.6 * k).addScaledVector(eatOff[i % 4], k * 0.9); d.scale.setScalar(1 - smooth((u - 0.9) / 0.06)); d.updateMatrix(); lyso.setMatrixAt(i, d.matrix); });
        lyso.instanceMatrix.needsUpdate = true;
        // 趨化訊號
        CH.forEach((c, i) => { c.t += dt; if (c.t > 5) c.t -= 5; const k = c.t / 5; d.position.copy(B0).addScaledVector(c.d, 0.2 + 4.2 * k); d.scale.setScalar(Math.min(1, k * 8) * (1 - k)); d.updateMatrix(); chem.setMatrixAt(i, d.matrix); });
        chem.instanceMatrix.needsUpdate = true;
        famG.forEach((g, i) => { g.rotation.y = s.t * 0.25 + i; g.position.y = LY + 0.06 * Math.sin(s.t + i); });
        // 抗體
        abM.begin();
        AB.forEach((a) => { const k = ((s.t / 8 + a.off) % 1); const tr = smooth(k / 0.45);
          tmp.copy(a.a).lerp(a.b, tr); if (tr < 1) tmp.y += Math.sin(k * 20) * 0.08;
          Q.setFromUnitVectors(UP, tr < 1 ? V().subVectors(a.b, a.a).normalize() : a.n.clone().negate());
          abM.add(tmp, Q, 1.6 * (k > 0.93 ? (1 - k) / 0.07 : Math.min(1, k * 12))); });
        abM.end();
        tq.rotation.set(0, 0, 0); tqb.forEach((m, i) => { m.rotation.y = s.t * 0.1 + i; });
      },
    };
  },
};
