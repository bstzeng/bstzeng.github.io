// 細胞膜運輸與粒線體
import { THREE, V, tissue, glow, blob, batch, addRod, rng, smooth, clamp, lerp } from '../util.js';

export default {
  build({ part }) {
    const T = THREE, root = new T.Group(), R = rng(31);

    // ---- 細胞膜 ----
    const Mb = new T.Group(); Mb.position.set(-3.5, 0, 0); root.add(Mb);
    const prot = [-1.9, -0.2, 1.7];
    const lip = [];
    for (let x = -3.2; x <= 3.21; x += 0.34) for (let z = -1.4; z <= 1.41; z += 0.34) {
      if (prot.some((p) => Math.abs(x - p) < 0.62 && Math.abs(z) < 0.62)) continue;
      for (const sd of [1, -1]) lip.push({ x, z, sd, ph: R() * 6 });
    }
    const heads = batch(new T.SphereGeometry(0.15, 10, 8), tissue(0xf0b27a, { rough: 0.5 }), lip.length);
    const tails = batch(new T.CylinderGeometry(0.035, 0.035, 1, 5), tissue(0xf5e8c8, { rough: 0.7 }), lip.length * 2);
    const bil = new T.Group(); bil.add(heads, tails); Mb.add(bil);
    part(bil, '磷脂雙層', '每個磷脂分子有一個親水的「頭」（橘）和兩條疏水的「尾巴」（淡黃）。兩層磷脂尾對尾排列，形成厚約 7～8 奈米的屏障，油性的中間讓離子和大分子很難通過。', { at: [-2.8, 0.75, 1.2] });
    const lab = (g, txt, at) => { const o = new T.Group(); g.add(o); part(o, txt, '', { at }); };
    lab(Mb, '細胞外', [-3.2, 1.9, 0]); lab(Mb, '細胞內（細胞質）', [-3.2, -1.9, 0]);
    // 水通道蛋白
    const aq = new T.Group(); aq.position.x = prot[0]; Mb.add(aq);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; const c = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 1.5, 10), tissue(0x5a9ae0, { opacity: 0.85 })); c.position.set(Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32); c.rotation.z = 0.12 * Math.sin(a); aq.add(c); }
    part(aq, '水通道蛋白', '專門讓水通過的通道，窄到水分子只能排成一列，每秒可通過約 30 億個水分子，卻擋住質子和離子。腎臟集尿管就是靠調整它的數量來決定尿量。');
    const water = new T.InstancedMesh(new T.SphereGeometry(0.06, 8, 6), glow(0x8fd8ff, 1.4), 14); water.frustumCulled = false; Mb.add(water);
    // 葡萄糖載體
    const gl = new T.Group(); gl.position.set(prot[1], 0, 0.1); Mb.add(gl);
    const hA = new T.Mesh(blob(0.26, 0.8, 0.42, 0.06, 2, 1), tissue(0x7ac08a)), hB = new T.Mesh(blob(0.26, 0.8, 0.42, 0.06, 2, 2), tissue(0x7ac08a)); hA.position.x = -0.24; hB.position.x = 0.24; gl.add(hA, hB);
    part(gl, '葡萄糖載體', '載體蛋白會先在一側抓住葡萄糖，然後改變形狀（像旋轉門），把它翻到另一側放出。不耗能，但速度比通道慢得多。胰島素會讓肌肉和脂肪細胞把更多這種載體送到細胞膜上。');
    const glu = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.07, 6), glow(0xffa94d, 1.3)); Mb.add(glu);
    // 鈉鉀幫浦
    const pump = new T.Mesh(blob(0.5, 0.88, 0.5, 0.08, 2, 5), tissue(0xe8a050, { rough: 0.5 })); pump.position.x = prot[2]; Mb.add(pump);
    part(pump, '鈉鉀幫浦', '主動運輸的代表：逆著濃度差，每分解 1 個 ATP 把 3 個 Na⁺ 送出、2 個 K⁺ 送入。全身細胞約有 20～25% 的 ATP 花在這台幫浦上（神經細胞更高）。');
    const naM = new T.InstancedMesh(new T.SphereGeometry(0.09, 10, 8), glow(0xffd84a, 1.4), 3), kM = new T.InstancedMesh(new T.SphereGeometry(0.1, 10, 8), glow(0xb38cff, 1.4), 2);
    const atp = new T.Mesh(new T.SphereGeometry(0.11, 12, 10), glow(0xff6a4a, 1.6)), adp = new T.Mesh(new T.SphereGeometry(0.08, 10, 8), glow(0xc0603a, 1.2));
    [naM, kM].forEach((m) => { m.frustumCulled = false; }); Mb.add(naM, kM, atp, adp);
    // 氧氣與二氧化碳（簡單擴散）
    const gasN = 10;
    const o2 = new T.InstancedMesh(new T.CapsuleGeometry(0.06, 0.1, 4, 8), glow(0x7fe0ff, 1.5), gasN), co2 = new T.InstancedMesh(new T.CapsuleGeometry(0.06, 0.22, 4, 8), glow(0xbdbdbd, 1.2), gasN);
    [o2, co2].forEach((m) => { m.frustumCulled = false; Mb.add(m); });
    const gas = Array.from({ length: gasN * 2 }, (_, i) => ({ x: lerp(-3, 3, R()), z: (R() - .5) * 2.4, off: R(), o2: i < gasN }));
    const gasPart = new T.Group(); Mb.add(gasPart); gasPart.add(o2, co2);
    part(gasPart, '氧氣與二氧化碳', '小而不帶電的氣體分子可以直接溶進油性的膜中間、穿過去，從濃度高的一側擴散到低的一側，完全不需要能量或蛋白質幫忙。', { at: [2.8, 1.5, 0] });

    // ---- 粒線體 ----
    const clip = [new T.Plane(V(0, 0, -1), 0)];
    const MI = new T.Group(); MI.position.set(4.8, 0, 0); root.add(MI);
    const outer = new T.Mesh(new T.CapsuleGeometry(1.25, 2.9, 16, 48).rotateZ(Math.PI / 2), tissue(0xe89a7a, { opacity: 0.45, side: T.DoubleSide, clip })); MI.add(outer);
    part(outer, '外膜', '平滑的外層膜，有許多孔蛋白，小分子可以自由通過。', { at: [0, 1.3, -0.3] });
    const innerG = new T.Group(); MI.add(innerG);
    const imat = tissue(0xf2b48c, { side: T.DoubleSide, clip, rough: 0.55 });
    innerG.add(new T.Mesh(new T.CapsuleGeometry(1.06, 2.75, 16, 48).rotateZ(Math.PI / 2), imat));
    const cr = [];
    for (let i = 0; i < 7; i++) { const x = -1.65 + i * 0.55, up = i % 2 ? 1 : -1; const b = new T.Mesh(new T.CapsuleGeometry(0.07, 1.1, 6, 12), imat); b.scale.z = 9; b.position.set(x, up * 0.42, 0); innerG.add(b); cr.push({ x, up }); }
    part(innerG, '內膜嵴', '內膜向內摺成許多「嵴」，大幅增加面積。上面排滿電子傳遞鏈和 ATP 合成酶。內膜把氫離子關在兩層膜之間，形成濃度差。', { at: [-0.5, -0.9, 0] });
    const syn = batch(new T.SphereGeometry(0.08, 8, 6), tissue(0xd04a3a), 80), stalk = batch(new T.CylinderGeometry(0.025, 0.025, 1, 5), tissue(0xa0c070), 80);
    MI.add(syn, stalk);
    const synPos = []; cr.forEach((c) => { for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) synPos.push({ x: c.x + sd * 0.07, y: c.up * (0.95 - k * 0.3), z: -0.2 - k * 0.15, sd }); });
    const syG = new T.Group(); MI.add(syG); syG.add(syn, stalk);
    part(syG, 'ATP 合成酶', '鑲在內膜上的分子馬達（紅色小球），氫離子流過時會讓它旋轉並合成 ATP。下一步會放大來看。', { at: [0.5, 0.2, -0.5] });
    const hM = new T.InstancedMesh(new T.SphereGeometry(0.045, 6, 5), glow(0xff5a5a, 1.5), 40), aM = new T.InstancedMesh(new T.SphereGeometry(0.06, 8, 6), glow(0xffe36a, 1.8), 30);
    [hM, aM].forEach((m) => { m.frustumCulled = false; MI.add(m); });
    const hD = Array.from({ length: 40 }, () => ({ a: R() * Math.PI * 2, x: (R() - .5) * 4.2, sp: (R() - .5) * 0.6 })), aD = Array.from({ length: 30 }, () => ({ p: V((R() - .5) * 3.6, (R() - .5) * 1.4, -R() * 0.8), v: V(R() - .5, R() - .5, -R() * 0.2).multiplyScalar(0.4) }));

    // ---- ATP 合成酶放大 ----
    const AS = new T.Group(); AS.position.set(10.6, 0, 0); root.add(AS);
    const slab = new T.Mesh(new T.BoxGeometry(3.4, 0.55, 2.6), tissue(0xf2b48c, { opacity: 0.45 })); slab.renderOrder = 2; AS.add(slab);
    lab(AS, '膜間腔（H⁺ 多）', [-1.6, 1.4, 0]); lab(AS, '基質（H⁺ 少）', [-1.6, -1.6, 0]);
    const rotor = new T.Group(); AS.add(rotor);
    for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; const c = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.75, 10), tissue(k === 0 ? 0x4a90c0 : 0x7ac0e0)); c.position.set(Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45); rotor.add(c); }
    const gam = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 1.8, 12), tissue(0x6a8ad8)); gam.position.y = -1.0; rotor.add(gam);
    const cam = new T.Mesh(new T.BoxGeometry(0.12, 0.3, 0.35), tissue(0x3a5ab8)); cam.position.set(0.12, -1.6, 0); rotor.add(cam);
    const head = new T.Group(); head.position.y = -1.95; AS.add(head);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; const b = new T.Mesh(new T.SphereGeometry(0.34, 20, 16), tissue(k % 2 ? 0xd06050 : 0xe8a050, { rough: 0.5 })); b.position.set(Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42); head.add(b); }
    const asub = new T.Mesh(blob(0.32, 0.45, 0.4, 0.06, 2, 7), tissue(0xa0c070)); asub.position.set(0.85, 0, 0); AS.add(asub);
    const bst = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.1, 8), tissue(0xa0c070)); bst.position.set(0.95, -1.15, 0); AS.add(bst);
    const top = new T.Mesh(new T.SphereGeometry(0.12, 10, 8), tissue(0xa0c070)); top.position.set(0.5, -2.35, 0); AS.add(top);
    const synAll = new T.Group(); AS.add(synAll); [rotor, head, asub, bst, top].forEach((o) => synAll.add(o));
    part(synAll, 'ATP 合成酶（放大）', '下半部 F₀ 嵌在內膜中，是一圈會轉的「c 環」（藍）；上半部 F₁ 是 3 對 α（橘）／β（紅）次單元組成的頭。氫離子經 a 次單元（綠）流過 c 環使它旋轉，中央軸（γ）跟著轉，逐一擠壓三個 β 次單元，把 ADP + 磷酸 組成 ATP。', { at: [1.3, -1.2, 0] });
    const hpN = 16, hp = new T.InstancedMesh(new T.SphereGeometry(0.07, 8, 6), glow(0xff5a5a, 1.6), hpN), ap = new T.InstancedMesh(new T.SphereGeometry(0.09, 10, 8), glow(0xffe36a, 1.8), 9);
    [hp, ap].forEach((m) => { m.frustumCulled = false; AS.add(m); });

    const steps = [
      { title: '細胞膜：磷脂雙層', text: '每個細胞都被一層細胞膜包住。它由兩層磷脂分子排成：親水的頭朝外接觸水，疏水的尾藏在中間。膜像流動的油膜，磷脂和蛋白質可以在其中橫向移動，稱為「流體鑲嵌模型」。膜上的蛋白質就是各種進出的關卡。',
        focus: ['磷脂雙層'], cam: { pos: [-3.5, 2.8, 7.8], target: [-3.5, 0, 0] } },
      { title: '簡單擴散', text: '氧氣（青色）、二氧化碳（灰色）這類小而不帶電的分子，可以直接穿過磷脂層，從濃度高的一側往低的一側移動，不需要能量也不需要蛋白質。細胞不停消耗氧、產生二氧化碳，所以氧一直往內走、二氧化碳一直往外走。',
        focus: ['氧氣與二氧化碳', '磷脂雙層'], cam: { pos: [-3.0, 1.8, 6.2], target: [-3.0, 0, 0] } },
      { title: '協助擴散：通道與載體', text: '水、葡萄糖、離子無法直接穿過油性的膜中間，需要「通道蛋白」（例如水通道蛋白，水分子排成一列通過）或「載體蛋白」（例如葡萄糖載體，會變形把葡萄糖從一側翻到另一側）。方向仍然是順著濃度差，所以不耗能。',
        focus: ['水通道蛋白', '葡萄糖載體'], cam: { pos: [-4.6, 1.8, 7.0], target: [-4.6, 0, 0] } },
      { title: '主動運輸：鈉鉀幫浦', text: '主動運輸是「逆流而上」，必須花能量。鈉鉀幫浦每分解一個 ATP（紅色小球），就把 3 個 Na⁺（黃）送出細胞、2 個 K⁺（紫）送進細胞。這個濃度差是神經訊號、肌肉收縮、腸道吸收葡萄糖的基礎。',
        focus: ['鈉鉀幫浦'], cam: { pos: [-1.6, 1.8, 6.6], target: [-1.8, 0, 0] } },
      { title: '粒線體：細胞的發電廠', text: '粒線體有內外兩層膜，內膜摺成許多「嵴」增加面積。葡萄糖與脂肪分解後的電子在內膜的電子傳遞鏈上傳遞，釋放的能量用來把氫離子（紅點）打到兩層膜之間，像在水壩後面蓄水。最後電子交給氧氣變成水——這就是我們需要呼吸的原因。粒線體有自己的 DNA，只從母親遺傳。',
        focus: ['外膜', '內膜嵴'], cam: { pos: [4.8, 1.6, 9.2], target: [4.8, 0, 0] } },
      { title: 'ATP 合成酶：會轉的分子馬達', text: '氫離子（紅）順著濃度差流回基質時，推動 ATP 合成酶的 c 環旋轉（每秒可達 100 轉以上），中央軸跟著轉，每轉一圈約做出 3 個 ATP（黃）。一個人每天製造和消耗的 ATP，重量約等於自己的體重——但體內同一時間只有約 250 公克，不停回收再利用。',
        focus: ['ATP 合成酶（放大）'], cam: { pos: [10.6, 0, 6.8], target: [10.6, -0.5, 0] } },
    ];

    const P = V(), Q = V(), dmy = new T.Object3D();
    const path = (pts, u) => { const n = pts.length - 1, s = Math.min(n - 1, Math.floor(u * n)); return P.lerpVectors(pts[s], pts[s + 1], smooth(u * n - s)); };
    return {
      root, steps,
      update(dt, s) {
        const t = s.t;
        // 磷脂擺動
        heads.begin(); tails.begin(); let i = 0;
        for (const l of lip) {
          const w = 0.03 * Math.sin(t * 2 + l.ph), y = l.sd * (0.6 + w);
          heads.add(P.set(l.x, y, l.z), null, 1);
          for (const dx of [-0.05, 0.05]) addRod(tails, Q.set(l.x + dx, y - l.sd * 0.12, l.z), V(l.x + dx + w, l.sd * 0.08, l.z), 1);
        }
        heads.end(); tails.end();
        // 水
        for (let k = 0; k < 14; k++) { const u = (t * 0.25 + k / 14) % 1; dmy.position.set(prot[0] + (u < 0.3 || u > 0.7 ? Math.sin(k * 3) * 0.6 * Math.abs(u - 0.5) : 0), lerp(1.8, -1.8, u), u < 0.3 || u > 0.7 ? Math.cos(k * 2) * 0.6 * Math.abs(u - 0.5) : 0); dmy.updateMatrix(); water.setMatrixAt(k, dmy.matrix); }
        water.instanceMatrix.needsUpdate = true;
        // 葡萄糖載體（3 秒一循環）
        const g = (t / 3) % 1, rock = g < 0.35 ? 0 : g < 0.55 ? smooth((g - 0.35) / 0.2) : g < 0.85 ? 1 : 1 - smooth((g - 0.85) / 0.15);
        hA.rotation.z = lerp(0.22, -0.22, rock); hB.rotation.z = lerp(-0.22, 0.22, rock);
        const gx = prot[1];
        if (g < 0.3) glu.position.lerpVectors(V(gx - 0.6, 1.9, 0.5), V(gx, 0.5, 0.1), smooth(g / 0.3));
        else if (g < 0.6) glu.position.lerpVectors(V(gx, 0.5, 0.1), V(gx, -0.5, 0.1), smooth((g - 0.3) / 0.3));
        else glu.position.lerpVectors(V(gx, -0.5, 0.1), V(gx + 0.7, -1.9, 0.5), smooth((g - 0.6) / 0.4));
        glu.rotation.set(t, t * 0.7, 0);
        // 鈉鉀幫浦
        const pq = (t / 3) % 1, px = prot[2];
        for (let k = 0; k < 3; k++) { path([V(px - 0.5 + k * 0.3, -1.8, 0.4), V(px, -0.2, 0.15), V(px, 0.3, 0.1), V(px - 0.4 + k * 0.4, 1.8, 0.4)], clamp((pq - k * 0.04) / 0.55)); dmy.position.copy(P); dmy.updateMatrix(); naM.setMatrixAt(k, dmy.matrix); }
        for (let k = 0; k < 2; k++) { path([V(px + 0.3 - k * 0.5, 1.8, -0.3), V(px, 0.3, -0.1), V(px, -0.3, -0.1), V(px + 0.4 - k * 0.6, -1.8, -0.3)], clamp((pq - 0.45 - k * 0.05) / 0.5)); dmy.position.copy(P); dmy.updateMatrix(); kM.setMatrixAt(k, dmy.matrix); }
        naM.instanceMatrix.needsUpdate = kM.instanceMatrix.needsUpdate = true;
        atp.visible = pq < 0.3; adp.visible = pq >= 0.3 && pq < 0.7;
        atp.position.lerpVectors(V(px + 0.9, -1.9, 0.3), V(px + 0.3, -0.8, 0.2), smooth(pq / 0.3)); adp.position.lerpVectors(V(px + 0.3, -0.8, 0.2), V(px + 1.2, -2.0, 0.4), smooth((pq - 0.3) / 0.4));
        pump.scale.set(1 + 0.05 * Math.sin(pq * Math.PI * 2), 1, 1 - 0.05 * Math.sin(pq * Math.PI * 2));
        // 氣體
        gas.forEach((q, k) => { const u = (t * 0.18 + q.off) % 1, y = q.o2 ? lerp(2.0, -2.0, u) : lerp(-2.0, 2.0, u); dmy.position.set(q.x + Math.sin(t + k) * 0.2, y, q.z); dmy.rotation.set(t + k, t * 0.5, 0); dmy.scale.setScalar(Math.sin(Math.PI * u) * 1.2); dmy.updateMatrix(); (q.o2 ? o2 : co2).setMatrixAt(k % gasN, dmy.matrix); });
        o2.instanceMatrix.needsUpdate = co2.instanceMatrix.needsUpdate = true;
        // 粒線體
        syn.begin(); stalk.begin();
        for (const sp of synPos) { const b = V(sp.x, sp.y, sp.z), h = V(sp.x + sp.sd * 0.2, sp.y, sp.z); addRod(stalk, b, h, 1); syn.add(h, null, 1); }
        syn.end(); stalk.end();
        hD.forEach((h, k) => { h.a += dt * h.sp; dmy.position.set(h.x, Math.cos(h.a) * 1.15, -Math.abs(Math.sin(h.a)) * 1.15 - 0.02); dmy.scale.setScalar(1); dmy.updateMatrix(); hM.setMatrixAt(k, dmy.matrix); });
        hM.instanceMatrix.needsUpdate = true;
        aD.forEach((a, k) => { a.p.addScaledVector(a.v, dt); if (Math.abs(a.p.x) > 1.9) a.v.x *= -1; if (Math.abs(a.p.y) > 0.85) a.v.y *= -1; if (a.p.z > -0.05 || a.p.z < -0.9) a.v.z *= -1; dmy.position.copy(a.p); dmy.updateMatrix(); aM.setMatrixAt(k, dmy.matrix); });
        aM.instanceMatrix.needsUpdate = true;
        // ATP 合成酶
        rotor.rotation.y = -t * 2.1;
        for (let k = 0; k < hpN; k++) {
          const u = (t * 0.33 + k / hpN) % 1;
          if (u < 0.35) dmy.position.lerpVectors(V(1.6 - (k % 4) * 0.3, 1.6, (k % 3 - 1) * 0.5), V(0.62, 0.35, 0), smooth(u / 0.35));
          else if (u < 0.7) { const a = -t * 2.1 + (k / hpN) * 6; dmy.position.set(Math.cos(a) * 0.55, lerp(0.3, -0.3, (u - 0.35) / 0.35), Math.sin(a) * 0.55); }
          else dmy.position.lerpVectors(V(0.5, -0.4, 0.2), V(-1.4 + (k % 4) * 0.2, -1.2, (k % 3 - 1) * 0.6), smooth((u - 0.7) / 0.3));
          dmy.scale.setScalar(1); dmy.updateMatrix(); hp.setMatrixAt(k, dmy.matrix);
        }
        hp.instanceMatrix.needsUpdate = true;
        for (let k = 0; k < 9; k++) { const u = (t * 0.35 + k / 9) % 1, a = (k % 3) * 2.09 + 0.5; dmy.position.lerpVectors(V(Math.cos(a) * 0.6, -1.95, Math.sin(a) * 0.6), V(Math.cos(a) * 2.0, -2.6 - u, Math.sin(a) * 1.4), smooth(u)); dmy.scale.setScalar(1 - u * 0.5); dmy.updateMatrix(); ap.setMatrixAt(k, dmy.matrix); }
        ap.instanceMatrix.needsUpdate = true;
      },
    };
  },
};
