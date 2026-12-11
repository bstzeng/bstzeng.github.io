// 血小板與凝血：血管收縮、血小板栓、纖維蛋白網、收縮與修復
import { THREE, V, curve, tissue, glow, blob, organic, fbm, varTube, tubeMesh, batch, addRod, rng, smooth, clamp, lerp, pulse } from '../util.js';
import { rbcGeometry } from './rbc.js';

const P = 32;

// 拿掉符合條件的三角形（挖出傷口）
function holed(geo, cut) {
  const p = geo.attributes.position, idx = geo.index.array, keep = [], a = V(), b = V(), c = V();
  for (let i = 0; i < idx.length; i += 3) {
    a.fromBufferAttribute(p, idx[i]); b.fromBufferAttribute(p, idx[i + 1]); c.fromBufferAttribute(p, idx[i + 2]);
    if (!cut(a.add(b).add(c).multiplyScalar(1 / 3))) keep.push(idx[i], idx[i + 1], idx[i + 2]);
  }
  geo.setIndex(keep); return geo;
}

export default {
  build({ part, renderer }) {
    renderer.localClippingEnabled = true;
    const T = THREE, root = new T.Group(), R = rng(31);
    const RI = 1.3, RO = 1.75, XL = 6.5;
    const clip = [new T.Plane(V(0, 0, -1), 0.05)];
    const G = new T.Group(); root.add(G);
    const axis = curve([[-XL, 0, 0], [0, 0, 0], [XL, 0, 0]]);
    const inHole = (w) => (r) => (v) => Math.abs(v.x) < w && v.y > r * 0.84;

    const intima = new T.Mesh(holed(varTube(axis, RI, 120, 48), inHole(0.55)(RI)), tissue(0xeab4b4, { side: T.DoubleSide, clip, sheen: 0.6 })); G.add(intima);
    part(intima, '內皮細胞', '血管最內層的一層細胞，表面光滑並會分泌一氧化氮、前列環素等物質，平時讓血小板和凝血因子「不會黏」。', { at: [-3.5, RI - 0.05, -0.3] });
    const media = new T.Mesh(holed(varTube(axis, RO, 120, 48), inHole(0.75)(RO)), tissue(0xb85a5a, { side: T.DoubleSide, clip, rough: 0.6 })); G.add(media);
    part(media, '血管平滑肌', '包在內皮外面的肌肉層。受傷時會立刻收縮，讓血管變窄、減少出血，這是止血的第一步。', { at: [-4.5, -RO, -0.4] });
    const colG = new T.Group(); G.add(colG); const colM = tissue(0xf2e0a8, { clip, emissive: 0x000000 });
    for (let i = 0; i < 10; i++) {
      const a0 = (R() - .5) * 1.4, rr = 1.42 + R() * 0.22, pts = [];
      for (let k = 0; k <= 8; k++) { const a = a0 + Math.sin(k * 1.3 + i) * 0.12; pts.push([-1.8 + k * 0.45, rr * Math.cos(a), -rr * Math.abs(Math.sin(a))]); }
      colG.add(tubeMesh(pts, 0.022, colM, 60, 5));
    }
    part(colG, '膠原蛋白', '內皮底下的結締組織纖維。平時被內皮擋住；一旦血管破裂露出來，就是血小板黏附、凝血啟動的「警報器」。', { at: [0.2, 1.5, -0.2] });
    const patchGeo = (r) => new T.CylinderGeometry(r, r, 1.25, 24, 1, true, Math.PI / 2 - 0.7, 1.4).rotateZ(Math.PI / 2);
    const patchI = new T.Mesh(patchGeo(RI), tissue(0xeab4b4, { side: T.DoubleSide, clip, sheen: 0.6 })), patchO = new T.Mesh(patchGeo(RO), tissue(0xb85a5a, { side: T.DoubleSide, clip }));
    G.add(patchI, patchO);

    // ---- 血流 ----
    const rbcG = rbcGeometry(0.36).rotateZ(Math.PI / 2), rbcM = tissue(0xc8181a, { coat: 0.5, rough: 0.4 });
    const RB = Array.from({ length: 18 }, (_, i) => { const m = new T.Mesh(rbcG, rbcM); G.add(m); const a = R() * 6.28, r = R() * 0.85; return { m, off: i / 18, y: r * Math.cos(a), z: -Math.abs(r * Math.sin(a)) - 0.1, ph: R() * 6 }; });
    part(RB[0].m, '紅血球', '一般隨血流漂過；凝血時會被纖維蛋白網困住，讓血塊呈紅色。', { label: false });
    const discG = new T.SphereGeometry(1, 16, 10).scale(0.2, 0.065, 0.2);
    const spikyG = organic(new T.IcosahedronGeometry(1, 4), (v) => { const n = fbm(v.x * 2.6 + 4, v.y * 2.6, v.z * 2.6, 2); v.multiplyScalar(1 + 1.1 * Math.max(0, n - 0.48) ** 1.2 * 2.2); }).scale(0.13, 0.13, 0.13);
    const discB = batch(discG, tissue(0xe8c870, { rough: 0.45, coat: 0.5 }), 60), spikyB = batch(spikyG, tissue(0xf0b040, { rough: 0.5, coat: 0.4 }), 40);
    G.add(discB, spikyB);
    part(discB, '血小板（靜止）', '直徑 2～4 微米、沒有細胞核的扁圓盤。每微升血液約有 15～40 萬個，壽命 7～10 天。', { at: [-4.2, -0.6, -0.3] });
    part(spikyB, '血小板（活化）', '活化的血小板變成有很多偽足的球形，翻出表面的受體互相抓住，並釋放顆粒裡的 ADP、血栓素 A₂、血清素，召集更多血小板。', { at: [0.2, 1.05, 0.2] });
    const flowP = Array.from({ length: 16 }, (_, i) => { const a = R() * 6.28, r = 0.3 + R() * 0.8; return { off: i / 16, y: r * Math.cos(a), z: -Math.abs(r * Math.sin(a)), ph: R() * 6 }; });
    const plug = Array.from({ length: 32 }, (_, i) => {
      const L = Math.min(3, Math.floor(i / 9)), rr = [1.42, 1.62, 1.2, 1.02][L], a = (R() - .5) * (L === 1 ? 0.7 : 1.0), x = (R() - .5) * (L === 1 ? 0.9 : 1.25);
      return { p: V(x, rr * Math.cos(a), rr * Math.sin(a) * 0.6), tc: 0.17 + (i / 32) * 0.3 + R() * 0.02, q: new T.Quaternion().setFromEuler(new T.Euler(R() * 3, R() * 3, R() * 3)), y0: 0.55 + R() * 0.3, z0: -R() * 0.5 };
    });
    const trapped = Array.from({ length: 6 }, (_, i) => { const m = new T.Mesh(rbcG, rbcM); G.add(m); const a = (R() - .5) * 0.9; return { m, p: V((R() - .5) * 1.1, 1.08 * Math.cos(a) - 0.05, 0.6 * Math.sin(a)), tc: 0.52 + i * 0.022, r: new T.Euler(R() * 3, R() * 3, R() * 3) }; });
    // 顆粒釋放
    const gran = new T.InstancedMesh(new T.SphereGeometry(0.03, 6, 5), glow(0xff9a40, 1.6), 50); gran.frustumCulled = false; G.add(gran);
    const GR = Array.from({ length: 50 }, () => ({ t: R() * 1.2, k: 0, d: V(R() - .5, R() - .5, R() - .5).normalize() }));
    part(gran, '血小板分泌物', 'ADP 和血栓素 A₂ 會活化更多血小板。阿斯匹靈就是抑制血栓素 A₂ 的製造，所以能預防血栓，也會讓傷口比較不容易止血。', { label: false });
    // 纖維蛋白
    const fib = batch(new T.CylinderGeometry(1, 1, 1, 5, 1), tissue(0xf6f2e4, { rough: 0.4 }), 60); G.add(fib);
    const FB = Array.from({ length: 56 }, () => { const a = plug[Math.floor(R() * plug.length)].p, d = V(R() - .5, (R() - .5) * 0.6, (R() - .5) * 0.8).normalize().multiplyScalar(0.5 + R() * 0.7); return { a, b: a.clone().add(d), tg: 0.45 + R() * 0.22 }; });
    part(fib, '纖維蛋白網', '凝血反應的終點：凝血酶把血漿裡溶解的纖維蛋白原切成纖維蛋白，它們自己連成長絲、互相交聯，把血小板栓加固成牢固的血塊。', { at: [0.6, 0.9, 0.3] });
    // 出血
    const leak = new T.InstancedMesh(new T.SphereGeometry(0.06, 8, 6), tissue(0xb01818, { rough: 0.3, coat: 0.6 }), 40); leak.frustumCulled = false; G.add(leak);
    const LK = Array.from({ length: 40 }, () => ({ t: R(), x: (R() - .5) * 0.9, z: (R() - .5) * 0.5, s: 0.6 + R() * 0.6 }));
    const flash = new T.Mesh(new T.SphereGeometry(0.5, 20, 16), glow(0xffd27a, 1.5, 0.5)); flash.position.set(0, 1.55, 0); G.add(flash);

    // ---- 巨核細胞 ----
    const MK = new T.Group(); MK.position.set(-15, 0, 0); root.add(MK);
    MK.add(new T.Mesh(blob(1.5, 1.35, 1.4, 0.08, 1.6, 12), tissue(0xd8c4e4, { opacity: 0.55, sheen: 0.7 })));
    const mkn = new T.Group(); MK.add(mkn);
    for (let i = 0; i < 7; i++) { const m = new T.Mesh(blob(0.42, 0.36, 0.38, 0.1, 2, i), tissue(0x6a4aa0)); m.position.set(Math.cos(i * 0.9) * 0.4, Math.sin(i * 1.3) * 0.35, Math.sin(i * 0.9) * 0.25); mkn.add(m); }
    part(MK, '巨核細胞', '骨髓裡最大的細胞之一（直徑可達 100 微米），細胞核會複製 DNA 卻不分裂，變成多葉的巨大細胞核。它把細胞質拉成長長的突起伸進血管，沿途斷成一片片血小板。');
    const proC = [], proM = tissue(0xe0cce8);
    for (let i = 0; i < 5; i++) {
      const a = -0.9 + i * 0.45, s = V(Math.cos(a), Math.sin(a), 0.3 * Math.sin(i)).normalize();
      const pts = []; for (let k = 0; k <= 6; k++) { const r = 1.35 + k * 0.45; pts.push(V(s.x * r, s.y * r + Math.sin(k + i) * 0.18, s.z * r + Math.cos(k * 1.3) * 0.12)); }
      const c = curve(pts); proC.push(c); MK.add(tubeMesh(c, 0.05, proM, 50, 6));
      for (let k = 1; k <= 7; k++) { const b = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), proM); b.position.copy(c.getPointAt(k / 7.5)); b.scale.set(1, 0.6, 1); MK.add(b); }
    }
    const rel = batch(discG, tissue(0xe8c870, { rough: 0.45 }), 30); MK.add(rel);
    const RL = Array.from({ length: 30 }, (_, i) => ({ c: i % 5, off: i / 30, d: V(R() - .5, R() - .5, R() - .5).normalize() }));
    part(rel, '前血小板突起', '巨核細胞伸出的串珠狀突起。血流把末端一段段扯下來，就成了血小板；一個巨核細胞可以產生 1,000～5,000 個血小板。', { at: [2.5, 1.6, 0] });

    const steps = [
      { title: '血小板從哪裡來', text: '血小板不是完整的細胞，而是骨髓裡「巨核細胞」的碎片。巨核細胞把細胞質伸進骨髓的血管，像串珠一樣斷成一片片，所以血小板沒有細胞核。人體每天製造約 1,000 億個血小板，約三分之一暫存在脾臟。',
        focus: ['巨核細胞', '前血小板突起'], cam: { pos: [-13.4, 0.6, 11], target: [-13.4, 0, 0] } },
      { title: '受傷：血管先收縮', text: '這是一條被剖開一半的小血管。血管壁破裂後，血液從破口流出（右上角是出血速度）。受傷的平滑肌立刻反射性收縮，血管變窄、血流變慢，先把出血量降下來，替後面的步驟爭取時間。',
        focus: ['血管平滑肌', '膠原蛋白'], cam: { pos: [0.3, 1.4, 11.5], target: [0, 0.5, 0] }, ph: 0.08 },
      { title: '黏附與活化', text: '破口露出底下的膠原蛋白。血漿裡的「范氏因子」像雙面膠一樣一端黏住膠原、一端抓住經過的血小板。被抓住的血小板馬上活化：從扁圓盤變成長滿偽足的球，並釋放 ADP、血栓素 A₂ 等物質（橘色點），召集更多血小板。',
        focus: ['血小板（活化）', '膠原蛋白', '血小板（靜止）'], cam: { pos: [0.6, 2.3, 6.6], target: [0, 1.2, 0] }, ph: 0.17 },
      { title: '聚集：血小板栓', text: '活化的血小板翻出表面的 GPIIb/IIIa 受體，用纖維蛋白原當橋樑互相黏在一起，越堆越多，幾分鐘內就形成鬆軟的「血小板栓」堵住破口——這叫初級止血。這個栓還不牢固，需要下一步加固。',
        focus: ['血小板（活化）'], cam: { pos: [1.8, 2.5, 7], target: [0, 1.2, 0] }, ph: 0.3 },
      { title: '凝血：纖維蛋白網', text: '同時，受損組織露出的「組織因子」啟動一連串凝血因子的連鎖反應（凝血級聯），最後產生凝血酶，把血漿中的纖維蛋白原變成纖維蛋白長絲。長絲交織成網，把血小板栓加固，也困住紅血球，成為紅色的血塊。血友病就是缺少第 VIII 或第 IX 凝血因子，這個步驟做不好。',
        focus: ['纖維蛋白網', '紅血球'], cam: { pos: [0.8, 2.2, 6.4], target: [0, 1.15, 0] }, ph: 0.45 },
      { title: '血塊收縮與修復', text: '血小板裡的肌動蛋白和肌凝蛋白收縮，把血塊拉緊、讓傷口邊緣靠攏，並擠出血清。之後內皮細胞和平滑肌重新長好，血液裡的「胞漿素」再把纖維蛋白慢慢溶解掉。身體也有抗凝血機制，防止血塊長在沒受傷的地方；血塊若長錯地方（血栓），會堵住血管，造成心肌梗塞或中風。',
        focus: ['內皮細胞', '纖維蛋白網'], cam: { pos: [0.3, 1.5, 10.5], target: [0, 0.6, 0] }, ph: 0.78 },
    ];

    let lt = 0, bleed = 0; const tmp = V(), d = new T.Object3D(), Q0 = new T.Quaternion();
    return {
      root, steps,
      graph: { title: '出血速度（相對值）', min: 0, max: 105, ticks: [50, 100], value: () => bleed * 100, fmt: (v) => v < 2 ? '已止血' : `${Math.round(v)}%`, color: '#ff5a5a' },
      onStep(i, st) { if (st.ph != null) lt = st.ph * P; },
      update(dt, s) {
        lt += dt; const u = (lt % P) / P;
        const hurt = smooth((u - 0.09) / 0.02), heal = smooth((u - 0.84) / 0.12), open = hurt * (1 - heal);
        patchI.scale.set(1 - open, 1, 1); patchO.scale.set(1 - open, 1, 1); patchI.visible = patchO.visible = open < 0.99;
        flash.visible = u > 0.09 && u < 0.14; flash.scale.setScalar(0.5 + 8 * (u - 0.09)); flash.material.opacity = 0.5 * (1 - (u - 0.09) / 0.05);
        const con = smooth((u - 0.1) / 0.05) * (1 - smooth((u - 0.5) / 0.25)); const sc = 1 - 0.14 * con; G.scale.set(1, sc, sc);
        const seal = 0.68 * smooth((u - 0.19) / 0.28) + 0.32 * smooth((u - 0.47) / 0.2);
        bleed = open > 0 && u < 0.86 ? open * (1 - seal) * (1 - 0.3 * con) : 0;
        colM.emissive.setRGB(0.25, 0.18, 0).multiplyScalar(open * (1 - seal));
        // 紅血球
        RB.forEach((r) => { const x = -XL + 0.4 + (((r.off + s.t * 0.1) % 1) * (2 * XL - 0.8)); r.m.position.set(x, r.y + 0.05 * Math.sin(s.t + r.ph), r.z); r.m.rotation.set(0.4 * Math.sin(s.t * 0.8 + r.ph), 0.3 * Math.sin(s.t * 0.6 + r.ph), 0); });
        trapped.forEach((t) => { const k = u - t.tc; const vis = k > -0.12 && u < 0.95; t.m.visible = vis; if (!vis) return;
          if (k < 0) { t.m.position.set(t.p.x + k * P * 1.3, lerp(t.p.y, 0.4, smooth(-k / 0.04)), t.p.z * smooth(1 + k / 0.04)); } else t.m.position.copy(t.p).lerp(V(0, 1.3, 0), 0.2 * smooth((u - 0.8) / 0.1));
          t.m.rotation.copy(t.r); t.m.scale.setScalar(1 - smooth((u - 0.9) / 0.05)); });
        // 血小板
        discB.begin(); spikyB.begin();
        flowP.forEach((f) => { const x = -XL + 0.4 + (((f.off + s.t * 0.11) % 1) * (2 * XL - 0.8)); d.rotation.set(Math.sin(s.t + f.ph), s.t + f.ph, 0.3); d.quaternion.setFromEuler(d.rotation); discB.add(tmp.set(x, f.y, f.z), d.quaternion, 1); });
        const ctr = V(0, 1.3, 0);
        plug.forEach((p) => {
          const k = u - p.tc; if (k < -0.15 || u > 0.97) return;
          if (k < 0) { const x = p.p.x + k * P * 1.5, e = smooth(1 + k / 0.03); if (x < -XL + 0.3) return; discB.add(tmp.set(x, lerp(p.y0, p.p.y, e), lerp(p.z0, p.p.z, e)), p.q, 1); return; }
          const a = smooth(k / 0.04), fade = 1 - smooth((u - 0.9) / 0.06); tmp.copy(p.p).lerp(ctr, 0.22 * smooth((u - 0.78) / 0.1));
          if (a < 1) discB.add(tmp, p.q, (1 - a) * fade);
          spikyB.add(tmp, p.q, a * fade * (1 + 0.05 * Math.sin(s.t * 3 + p.tc * 40)));
        });
        discB.end(); spikyB.end();
        // 分泌顆粒
        const act = plug.filter((p) => u > p.tc + 0.02 && u < 0.6);
        GR.forEach((g, i) => { g.t += dt; if (g.t > 1.2) { g.t = 0; g.src = act.length ? act[Math.floor(Math.random() * act.length)].p : null; }
          const k = g.t / 1.2; if (!g.src) d.scale.setScalar(0); else { d.position.copy(g.src).addScaledVector(g.d, 0.15 + 0.7 * k); d.scale.setScalar(Math.min(1, k * 8) * (1 - k)); }
          d.rotation.set(0, 0, 0); d.updateMatrix(); gran.setMatrixAt(i, d.matrix); });
        gran.instanceMatrix.needsUpdate = true;
        // 纖維蛋白
        fib.begin();
        FB.forEach((f) => { const g = smooth((u - f.tg) / 0.06) * (1 - smooth((u - 0.9) / 0.06)); if (g <= 0.01) return;
          const sh = smooth((u - 0.78) / 0.1) * 0.22; const a = tmp.copy(f.a).lerp(ctr, sh), b = V().copy(f.a).lerp(f.b, g).lerp(ctr, sh); addRod(fib, a.clone(), b, 0.026); });
        fib.end();
        // 出血
        LK.forEach((l, i) => { l.t += dt * l.s * 0.8; if (l.t > 1) l.t -= 1; const k = l.t;
          d.position.set(l.x * (1 + k), 0.9 + k * 2.4, l.z + k * 0.3); d.scale.setScalar(bleed > 0.02 ? Math.min(1, bleed * 1.6) * (1 - k * 0.6) * (i / 40 < bleed + 0.05 ? 1 : 0) : 0); d.updateMatrix(); leak.setMatrixAt(i, d.matrix); });
        leak.instanceMatrix.needsUpdate = true;
        // 巨核細胞
        MK.rotation.y = Math.sin(s.t * 0.2) * 0.3; mkn.rotation.y = s.t * 0.1;
        rel.begin(); RL.forEach((r) => { const k = (s.t * 0.12 + r.off) % 1; const c = proC[r.c]; tmp.copy(c.getPointAt(1)).addScaledVector(r.d, k * 1.4).add(V(k * 0.8, 0, 0)); d.rotation.set(k * 6, k * 4, 0); d.quaternion.setFromEuler(d.rotation); rel.add(tmp, d.quaternion, 0.4 * Math.min(1, k * 10) * (1 - smooth((k - 0.85) / 0.15))); }); rel.end();
      },
    };
  },
};
