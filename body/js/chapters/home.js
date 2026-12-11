// 人體總覽：半透明人體，點器官進入章節
import { THREE, C, V, curve, tissue, rimShell, blob, organic, fbm, tubeMesh, varTube, flow, pulse } from '../util.js';

export default {
  build({ part }) {
    const T = THREE, root = new T.Group();
    const skin = rimShell(C.skin, 2.0, 0.75, 0.035);
    const UP = V(0, 1, 0);
    const limb = (a, b, r) => {
      const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length();
      const m = new T.Mesh(new T.CapsuleGeometry(r, L, 8, 20), skin); m.position.addVectors(A, B).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(UP, d.normalize()); m.renderOrder = 10; root.add(m); return m;
    };
    const ell = (p, r) => { const m = new T.Mesh(new T.SphereGeometry(1, 32, 24), skin); m.position.set(...p); m.scale.set(...r); m.renderOrder = 10; root.add(m); return m; };
    // 軀幹（旋轉體）
    const prof = [[0.001, -0.55], [0.75, -0.5], [0.98, -0.2], [1.02, 0.2], [0.9, 0.8], [0.82, 1.3], [0.9, 1.9], [1.02, 2.5], [1.12, 2.95], [1.05, 3.2], [0.7, 3.38], [0.3, 3.45], [0.001, 3.46]].map(([x, y]) => new T.Vector2(x, y));
    const torso = new T.Mesh(new T.LatheGeometry(prof, 48), skin); torso.scale.z = 0.58; torso.renderOrder = 10; root.add(torso);
    ell([0, 4.3, 0.02], [0.52, 0.64, 0.58]);
    limb([0, 3.3, 0], [0, 3.95, 0.02], 0.24);
    for (const s of [-1, 1]) {
      limb([s * 1.12, 3.02, 0], [s * 1.42, 1.48, 0], 0.2); limb([s * 1.42, 1.48, 0], [s * 1.6, 0.08, 0.08], 0.16);
      ell([s * 1.66, -0.32, 0.1], [0.11, 0.25, 0.07]);
      limb([s * 0.5, -0.35, 0], [s * 0.56, -2.6, 0.02], 0.3); limb([s * 0.56, -2.6, 0.02], [s * 0.56, -4.55, -0.05], 0.2);
      ell([s * 0.56, -4.8, 0.16], [0.15, 0.09, 0.32]);
    }

    // ---- 器官 ----
    const brainGeo = organic(new T.SphereGeometry(1, 72, 54), (v) => {
      const r = 1 - 0.5 * Math.pow(Math.max(0, 1 - Math.abs(fbm(v.x * 3.5 + 7, v.y * 3.5, v.z * 3.5, 3) * 2 - 1) * 1.6), 2) * 0.06;
      v.multiplyScalar(r); v.set(v.x * 0.46, v.y * 0.36, v.z * 0.54); if (v.y < -0.1) v.y = -0.1 + (v.y + 0.1) * 0.7;
    });
    const brain = new T.Mesh(brainGeo, tissue(C.brain, { rough: 0.6 })); brain.position.set(0, 4.45, -0.02); root.add(brain);
    part(brain, '腦', '神經系統的指揮中心，重約 1.4 公斤，消耗全身約 20% 的能量。', { go: 'brain' });

    const eyes = new T.Group(); root.add(eyes);
    for (const s of [-1, 1]) {
      const e = new T.Mesh(new T.SphereGeometry(0.085, 20, 16), tissue(C.sclera, { coat: 0.9, rough: 0.2 })); e.position.set(s * 0.19, 4.22, 0.47); eyes.add(e);
      const ir = new T.Mesh(new T.CircleGeometry(0.04, 20), tissue(0x4d7aa0, { rough: 0.3 })); ir.position.set(s * 0.19, 4.22, 0.556); eyes.add(ir);
    }
    part(eyes, '眼睛', '把光線聚焦在視網膜上並轉成神經訊號的感覺器官。', { go: 'eye' });

    const nerves = new T.Group(); root.add(nerves);
    const nmat = tissue(C.nerve, { emissive: 0x2a2000 });
    nerves.add(tubeMesh([[0, 4.1, -0.2], [0, 3.4, -0.32], [0, 2.0, -0.48], [0, 0.6, -0.45], [0, -0.3, -0.35]], 0.055, nmat, 60, 8));
    for (const s of [-1, 1]) {
      nerves.add(tubeMesh([[0, 3.2, -0.3], [s * 0.7, 3.0, -0.1], [s * 1.3, 2.3, 0], [s * 1.5, 1.0, 0.04], [s * 1.64, -0.2, 0.1]], 0.025, nmat, 50, 6));
      nerves.add(tubeMesh([[0, -0.2, -0.33], [s * 0.4, -0.6, -0.15], [s * 0.52, -2.0, -0.1], [s * 0.56, -3.6, -0.12], [s * 0.56, -4.7, 0.05]], 0.03, nmat, 60, 6));
    }
    part(nerves, '脊髓與神經', '脊髓從腦幹往下延伸約 45 公分，31 對脊神經從這裡分出，連到全身皮膚與肌肉。', { go: 'brain', at: [0, 1.6, -0.48] });

    const lungs = new T.Group(); root.add(lungs);
    const lungMat = tissue(C.lung, { opacity: 0.85, rough: 0.6 });
    const lungL = []; for (const s of [-1, 1]) {
      const m = new T.Mesh(blob(0.42, 0.78, 0.4, 0.05, 1.5, s + 3), lungMat); m.position.set(s * 0.52, 2.42, -0.02); lungs.add(m); lungL.push(m);
    }
    lungs.add(tubeMesh([[0, 3.55, 0.05], [0, 3.0, 0.02], [0, 2.85, 0]], 0.06, tissue(0xe8d8cc), 20, 10));
    part(lungs, '肺', '左右兩肺約有 3～5 億個肺泡，負責把氧氣送進血液、排出二氧化碳。', { go: 'lung', at: [-0.55, 2.5, 0.3] });

    const heart = new T.Mesh(blob(0.26, 0.33, 0.24, 0.04, 1.4, 5), tissue(C.heart, { coat: 0.6 })); heart.position.set(0.14, 2.02, 0.24); heart.rotation.z = 0.5; root.add(heart);
    part(heart, '心臟', '拳頭大小的肌肉幫浦，每天跳約 10 萬次。', { go: 'heart' });

    // 血管
    const vessels = new T.Group(); root.add(vessels);
    const amat = tissue(C.artery, { coat: 0.6 }), vmat = tissue(C.vein, { coat: 0.6 });
    const art = [
      [[0.1, 2.25, 0.1], [0.05, 2.75, -0.1], [0.12, 2.6, -0.35], [0.1, 1.5, -0.38], [0.05, 0.0, -0.3], [0.0, -0.3, -0.2]],
      [[0.0, -0.3, -0.2], [0.35, -0.6, 0], [0.5, -2.0, 0.05], [0.55, -3.6, 0], [0.56, -4.7, 0.15]],
      [[0.0, -0.3, -0.2], [-0.35, -0.6, 0], [-0.5, -2.0, 0.05], [-0.55, -3.6, 0], [-0.56, -4.7, 0.15]],
      [[0.05, 2.75, -0.1], [0.12, 3.3, 0.06], [0.15, 3.9, 0.15], [0.2, 4.3, 0.1]],
      [[0.05, 2.75, -0.1], [0.7, 2.95, 0.05], [1.32, 2.3, 0.08], [1.5, 1.0, 0.1], [1.6, -0.2, 0.14]],
      [[0.05, 2.75, -0.1], [-0.7, 2.95, 0.05], [-1.32, 2.3, 0.08], [-1.5, 1.0, 0.1], [-1.6, -0.2, 0.14]],
    ];
    const curvesA = art.map((p) => { const m = tubeMesh(p, 0.04, amat, 60, 8); vessels.add(m); return m.userData.curve; });
    const ven = art.map((p) => p.map(([x, y, z]) => [x - 0.07 * Math.sign(x || -1), y, z + 0.05]));
    ven[0] = [[-0.1, 2.2, 0.1], [-0.15, 2.6, -0.05], [-0.15, 1.5, -0.3], [-0.1, 0.0, -0.25], [-0.05, -0.3, -0.15]];
    const curvesV = ven.map((p) => { const m = tubeMesh(p, 0.035, vmat, 60, 8); vessels.add(m); return m.userData.curve; });
    part(vessels, '血管', '動脈（紅）把含氧血送出，靜脈（藍）把缺氧血帶回心臟。全身血管總長約 10 萬公里。', { go: 'heart', at: [1.5, 1.2, 0.1] });
    const cellGeo = new T.SphereGeometry(0.03, 6, 5);
    const flows = [...curvesA.map((c, i) => flow(c, { count: 14, geo: cellGeo, mat: tissue(0xff4a40, { emissive: 0x400000 }), seed: i + 3 })),
      ...curvesV.map((c, i) => flow(c, { count: 14, geo: cellGeo, mat: tissue(0x5070d0, { emissive: 0x000030 }), seed: i + 30 }))];
    flows.forEach((f) => root.add(f));

    const liver = new T.Mesh(blob(0.62, 0.3, 0.38, 0.05, 1.3, 8), tissue(C.liver, { coat: 0.5 })); liver.position.set(-0.36, 1.38, 0.12); liver.rotation.z = -0.25; root.add(liver);
    part(liver, '肝臟', '人體最大的內臟，約 1.5 公斤，負責代謝養分、解毒、製造膽汁。', { go: 'digest' });
    const stomachC = curve([[0.15, 1.75, 0.0], [0.55, 1.6, 0.15], [0.72, 1.2, 0.22], [0.5, 0.92, 0.3], [0.12, 1.0, 0.3]]);
    const stomach = new T.Mesh(varTube(stomachC, (u) => 0.08 + 0.2 * Math.sin(Math.PI * Math.min(1, u * 1.1)) ** 0.8, 40, 16), tissue(C.stomach, { coat: 0.5 }));
    root.add(stomach); part(stomach, '胃', '能撐到 1～1.5 公升的肌肉袋，以胃酸和酵素把食物攪成食糜。', { go: 'digest' });
    const gutPts = []; for (let i = 0; i <= 60; i++) { const t = i / 60; gutPts.push(V(Math.sin(t * Math.PI * 7) * 0.48, 0.85 - t * 0.95, 0.22 + Math.cos(t * Math.PI * 7) * 0.1)); }
    const guts = new T.Group(); root.add(guts);
    guts.add(new T.Mesh(varTube(curve(gutPts), 0.065, 300, 10), tissue(C.gut, { coat: 0.5 })));
    guts.add(tubeMesh([[-0.62, -0.25, 0.15], [-0.7, 0.6, 0.15], [-0.4, 0.82, 0.32], [0.4, 0.82, 0.32], [0.7, 0.6, 0.15], [0.68, -0.2, 0.12], [0.3, -0.42, 0.05], [0, -0.48, -0.05]], 0.1, tissue(C.colon, { coat: 0.4 }), 80, 12));
    part(guts, '腸道', '小腸約 6 公尺負責吸收養分，大腸約 1.5 公尺回收水分。', { go: 'digest', at: [0, 0.3, 0.4] });

    const kid = new T.Group(); root.add(kid);
    for (const s of [-1, 1]) {
      const k = new T.Mesh(blob(0.13, 0.23, 0.1, 0.03, 1.5, s), tissue(C.kidney, { coat: 0.5 })); k.position.set(s * 0.42, 1.0, -0.32); kid.add(k);
      kid.add(tubeMesh([[s * 0.36, 0.85, -0.28], [s * 0.25, 0.3, -0.2], [s * 0.1, -0.25, 0.1]], 0.018, tissue(0xe8dca0), 20, 6));
    }
    const bladder = new T.Mesh(blob(0.17, 0.14, 0.14, 0.02, 1, 2), tissue(0xe8c66a, { opacity: 0.8 })); bladder.position.set(0, -0.32, 0.18); kid.add(bladder);
    part(kid, '腎臟', '兩顆蠶豆形的過濾器，每天過濾約 180 公升血漿，產生約 1.5 公升尿液。', { go: 'kidney', at: [0.42, 1.0, -0.32] });

    const rep = new T.Group(); root.add(rep);
    const rpm = tissue(0xd88a96, { coat: 0.4 });
    for (const sx of [-1, 1]) { const g = new T.Mesh(blob(0.07, 0.05, 0.05, 0.03, 1, sx + 4), rpm); g.position.set(sx * 0.26, -0.4, 0.02); rep.add(g); }
    rep.add(tubeMesh([[-0.26, -0.4, 0.02], [-0.12, -0.3, 0.0], [0, -0.36, -0.02], [0.12, -0.3, 0.0], [0.26, -0.4, 0.02]], 0.02, rpm, 30, 6));
    part(rep, '生殖系統', '製造精子或卵子與性荷爾蒙的器官。男性的睪丸位在體外的陰囊，女性的卵巢與子宮位在骨盆腔內。點擊進入「生殖器官」。', { go: 'repro', at: [0.3, -0.42, 0.05] });

    const mus = new T.Group(); root.add(mus);
    const mmat = tissue(C.muscle, { opacity: 0.75, coat: 0.4 });
    const bic = new T.Mesh(blob(0.15, 0.5, 0.15, 0.03, 1, 9), mmat); bic.position.set(-1.29, 2.25, 0.1); bic.rotation.z = -0.19; mus.add(bic);
    for (const s of [-1, 1]) { const q = new T.Mesh(blob(0.2, 0.85, 0.17, 0.03, 1, 10 + s), mmat); q.position.set(s * 0.53, -1.45, 0.12); q.rotation.z = s * 0.03; mus.add(q); }
    part(mus, '骨骼肌', '全身 600 多塊骨骼肌約佔體重 40%，靠肌節裡的分子馬達收縮。', { go: 'muscle', at: [-1.29, 2.25, 0.25] });

    const steps = [
      { title: '歡迎來到人體運作圖書館', text: '這是一個半透明的人體。拖曳可以旋轉、滾輪或雙指可以縮放。點擊任何一個器官會跳出說明，按下「進入」就能看到它如何運作的 3D 動畫。左上角 ☰ 目錄可以切換到所有章節與「細胞館」。', cam: { pos: [0, 0.6, 17], target: [0, 0.3, 0] } },
      { title: '循環與呼吸', text: '心臟不停把血液打向全身，肺把氧氣送進血液、把二氧化碳排出。兩者合作，讓全身約 37 兆個細胞隨時都有氧氣可用。紅點是動脈血，藍點是靜脈血。', focus: ['心臟', '肺', '血管'], cam: { pos: [1.5, 2.4, 6.5], target: [0, 2.1, 0] } },
      { title: '消化與排泄', text: '消化道把食物拆解成小分子吸收；肝臟處理養分與解毒；腎臟過濾血液、調節水分與鹽分，把廢物變成尿液排出。', focus: ['肝臟', '胃', '腸道', '腎臟'], cam: { pos: [-1.5, 0.9, 6.5], target: [0, 0.7, 0] } },
      { title: '神經與感官', text: '腦與脊髓組成中樞神經，透過遍布全身的神經接收感覺、發出指令。眼睛是最重要的感覺器官之一，大腦約有三分之一的皮質參與處理視覺。', focus: ['腦', '眼睛', '脊髓與神經'], cam: { pos: [2.5, 3.8, 6], target: [0, 3.2, 0] } },
      { title: '動作', text: '全身 600 多塊骨骼肌約佔體重 40%。每一個動作，都是無數肌節裡的肌凝蛋白分子一起拉動肌動蛋白的結果。', focus: ['骨骼肌'], cam: { pos: [-3, 0, 10], target: [-0.3, 0.3, 0] } },
      { title: '生殖', text: '生殖系統負責製造精子與卵子，並分泌性荷爾蒙。點擊骨盆裡的「生殖系統」，或打開目錄的「生殖」分類，看生殖器官的構造、精子與卵子如何生成，以及射精的生理過程。', focus: ['生殖系統'], cam: { pos: [1.8, 0, 6.5], target: [0, -0.3, 0] } },
      { title: '往更小的尺度', text: '所有器官都由細胞組成，而細胞的運作最終由 DNA 與蛋白質決定。打開「☰ 目錄 → 細胞館」，看看紅血球、白血球、血小板、神經元、肌肉、β 細胞與粒線體在分子層級如何工作。', cam: { pos: [0, 0.6, 17], target: [0, 0.3, 0] } },
    ];

    let fp = 0;
    return {
      root, steps,
      update(dt, s) {
        const ph = (s.t / 1.0) % 1; heart.scale.setScalar(1 - 0.1 * pulse(ph, 0.2, 0.5) + 0.04 * pulse(ph, 0, 0.15));
        const br = 0.5 - 0.5 * Math.cos((s.t / 4) * Math.PI * 2); lungL.forEach((l) => l.scale.set(1 + 0.05 * br, 1 + 0.07 * br, 1 + 0.05 * br));
        fp += dt * 0.08; flows.forEach((f) => f.update(fp));
      },
    };
  },
};
