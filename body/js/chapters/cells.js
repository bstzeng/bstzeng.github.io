// 細胞館：典型動物細胞與特化細胞
import { THREE, C, V, curve, tissue, glow, blob, varTube, tubeMesh, branches, batch, rng } from '../util.js';
import { rbcGeometry } from './rbc.js';

export default {
  build({ part }) {
    const T = THREE, root = new T.Group(), R = rng(8);
    const clip = [new T.Plane(V(0, 0, -1), 0.2)];

    const cell = new T.Group(); root.add(cell);
    const mem = new T.Mesh(blob(3.2, 2.9, 3.0, 0.05, 1.2, 4), tissue(0x9cc8e0, { opacity: 0.3, side: T.DoubleSide, clip, sheen: 0.6 })); mem.renderOrder = 3; cell.add(mem);
    part(mem, '細胞膜', '包住細胞的磷脂雙層，控制物質進出，上面還有接收訊號的受體和辨識身分的醣蛋白。', { go: 'membrane', at: [2.2, 2.0, -1.2] });
    const nucG = new T.Group(); nucG.position.set(-0.4, 0.25, -0.4); cell.add(nucG);
    const nuc = new T.Mesh(blob(1.05, 1.0, 1.0, 0.04, 1.4, 2), tissue(0x8a6ac8, { rough: 0.5, sheen: 0.5 })); nucG.add(nuc);
    const nl = new T.Mesh(new T.SphereGeometry(0.38, 20, 16), tissue(0x4a2a78)); nl.position.set(0.3, 0.3, 0.75); nucG.add(nl);
    for (let i = 0; i < 26; i++) { const d = V(R() - .5, R() - .5, R() - .5).normalize(); const p = new T.Mesh(new T.TorusGeometry(0.07, 0.025, 6, 12), tissue(0xc0a8e8)); p.position.copy(d).multiplyScalar(1.02); p.lookAt(d.clone().multiplyScalar(3)); nucG.add(p); }
    part(nucG, '細胞核', '細胞的資訊中心，裡面是 46 條染色體（約 2 公尺長的 DNA）。深色的核仁負責製造核糖體。核膜上的核孔讓 mRNA 出去、蛋白質進來。', { go: 'dna' });
    const er = new T.Group(); cell.add(er); const erM = tissue(0x5aa0c8, { rough: 0.5 });
    const riboPts = [];
    for (let i = 0; i < 9; i++) {
      const r = 1.35 + (i % 3) * 0.25, arc = 2.2 + R() * 0.8, tor = new T.Mesh(new T.TorusGeometry(r, 0.06, 8, 48, arc), erM);
      tor.rotation.set(R() * Math.PI, R() * Math.PI, R() * Math.PI); tor.position.copy(nucG.position); er.add(tor); tor.updateMatrix();
      for (let k = 0; k < 14; k++) { const a = (k / 14) * arc; riboPts.push(V(Math.cos(a) * (r + 0.08), Math.sin(a) * (r + 0.08), 0).applyMatrix4(tor.matrix)); }
    }
    part(er, '內質網', '從核膜延伸出來的膜狀管道網。表面附著核糖體的「粗糙內質網」合成並摺疊蛋白質；「平滑內質網」製造脂質、儲存鈣離子、幫肝臟解毒。', { at: [1.0, 1.4, 0.3] });
    const rib = batch(new T.SphereGeometry(0.05, 6, 5), tissue(0x2f5a8a), 600); cell.add(rib);
    rib.begin(); riboPts.forEach((p) => rib.add(p)); for (let i = 0; i < 180; i++) { const p = V(R() - .5, R() - .5, R() - .5).multiplyScalar(5); if (p.length() < 2.6 && p.distanceTo(nucG.position) > 1.2) rib.add(p); } rib.end();
    part(rib, '核糖體', '蛋白質合成工廠，由 RNA 和蛋白質組成。一個細胞約有數百萬個。', { go: 'dna', at: [-1.6, -1.2, 0.5] });
    const golgi = new T.Group(); golgi.position.set(1.5, -0.8, 0.5); golgi.rotation.set(0.3, -0.6, 0.4); cell.add(golgi);
    for (let i = 0; i < 5; i++) { const d = new T.Mesh(new T.SphereGeometry(0.9 - i * 0.05, 32, 8, 0, Math.PI * 2, 0, 0.6), tissue(0xe0a040, { side: T.DoubleSide })); d.scale.y = 0.6; d.position.y = i * 0.13; golgi.add(d); }
    for (let i = 0; i < 6; i++) { const v = new T.Mesh(new T.SphereGeometry(0.08, 10, 8), tissue(0xf0c060)); v.position.set((R() - .5) * 1.4, 0.8 + R() * 0.3, (R() - .5) * 1.4); golgi.add(v); }
    part(golgi, '高基氏體', '一疊扁平的膜囊，像細胞的郵局：把內質網送來的蛋白質修飾、分類、包裝成囊泡，送往細胞膜或溶體。');
    const mito = new T.Group(); cell.add(mito); const mitoL = [];
    for (let i = 0; i < 8; i++) {
      const g = new T.Group(); const a = (i / 8) * Math.PI * 2; g.position.set(Math.cos(a) * 2.1, Math.sin(a * 1.7) * 1.2, Math.sin(a) * 1.6 - 0.2);
      g.rotation.set(R() * 3, R() * 3, R() * 3); mito.add(g);
      g.add(new T.Mesh(new T.CapsuleGeometry(0.22, 0.55, 8, 16), tissue(0xe07050, { rough: 0.45 })));
      for (let k = -2; k <= 2; k++) { const r = new T.Mesh(new T.TorusGeometry(0.2, 0.02, 4, 16), tissue(0xf0b090)); r.rotation.x = Math.PI / 2; r.position.y = k * 0.13; g.add(r); }
      mitoL.push(g);
    }
    part(mito, '粒線體', '細胞的發電廠，把養分和氧氣轉成 ATP。有自己的 DNA，據信源自十幾億年前被吞進細胞的細菌。', { go: 'membrane', at: [2.1, 0.2, 1.0] });
    const lys = new T.Group(); cell.add(lys);
    for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.SphereGeometry(0.17 + R() * 0.08, 14, 10), tissue(0x70c070, { sheen: 0.4 })); m.position.set((R() - .5) * 3.6, (R() - .5) * 3.2, (R() - .5) * 2.6); if (m.position.distanceTo(nucG.position) < 1.4) m.position.x += 2; lys.add(m); }
    part(lys, '溶體', '裝滿消化酵素（內部 pH 約 4.5）的小囊，分解老舊胞器、吞進來的細菌與廢物，是細胞的資源回收站。');
    const csk = []; for (let i = 0; i < 60; i++) { const a = V(R() - .5, R() - .5, R() - .5).normalize().multiplyScalar(1.2), b = V(R() - .5, R() - .5, R() - .5).normalize().multiplyScalar(2.8); csk.push(a.add(nucG.position), b); }
    cell.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(csk), new T.LineBasicMaterial({ color: 0x9fd0e8, transparent: true, opacity: 0.18 })));

    // ---- 特化細胞 ----
    const ring = new T.Group(); root.add(ring); const sats = [];
    const sat = (obj, a, name, desc, go) => { obj.scale.multiplyScalar(0.7); obj.position.set(Math.cos(a) * 7.2, Math.sin(a * 2) * 0.6, Math.sin(a) * 7.2); ring.add(obj); part(obj, name, desc, go ? { go } : {}); sats.push(obj); };
    const rbc = new T.Mesh(rbcGeometry(0.9), tissue(0xc8201e, { coat: 0.5 })); sat(rbc, 0, '紅血球', '沒有細胞核的雙凹圓盤，專門運送氧氣。點擊進入「紅血球攜氧」。', 'rbc');
    const nr = new T.Group(); const nm = tissue(0xd9a066);
    nr.add(new T.Mesh(blob(0.45, 0.4, 0.42, 0.06, 1.5, 3), nm));
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; for (const b of branches(V(0, 0, 0), V(Math.cos(a), Math.sin(a), (R() - .5) * 0.5), 0.6, 0.07, 2, R, { spreadA: 0.6 })) nr.add(new T.Mesh(varTube(curve(b.pts), b.r, 6, 5), nm)); }
    nr.add(tubeMesh([[0.4, 0, 0], [1.4, 0.15, 0], [2.4, -0.1, 0]], 0.05, nm, 12, 6));
    sat(nr, (3 * Math.PI) / 4, '神經元', '能產生並傳遞電訊號的細胞，靠樹突接收、軸突送出。點擊進入「神經元動作電位」。', 'neuron');
    const mf = new T.Group(); const cv = document.createElement('canvas'); cv.width = 4; cv.height = 64; const g2 = cv.getContext('2d');
    g2.fillStyle = '#e8b0a8'; g2.fillRect(0, 0, 4, 64); g2.fillStyle = '#a84a48'; g2.fillRect(0, 14, 4, 36);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.wrapT = T.RepeatWrapping; tex.repeat.set(1, 14);
    const fiberMat = tissue(0xffffff); fiberMat.map = tex;
    mf.add(new T.Mesh(new T.CylinderGeometry(0.4, 0.4, 3.0, 24).rotateZ(Math.PI / 2), fiberMat));
    for (let i = 0; i < 4; i++) { const n = new T.Mesh(new T.SphereGeometry(0.1, 10, 8), tissue(0x6a3a8a)); n.scale.set(2, 1, 1); n.position.set(-1.1 + i * 0.7, 0.38, 0.1); mf.add(n); }
    sat(mf, Math.PI, '肌肉細胞', '又長又粗、有許多細胞核的肌纖維，裡面滿是會滑動的肌絲。點擊進入「肌肉收縮」。', 'muscle');
    const wbc = new T.Mesh(blob(0.7, 0.7, 0.7, 0.18, 3, 9), tissue(0xeae6f0, { sheen: 0.6 })); sat(wbc, Math.PI / 4, '白血球', '免疫系統的士兵，會變形穿出血管、吞噬細菌或製造抗體。點擊進入「白血球與免疫」。', 'wbc');
    const plt = new T.Mesh(blob(0.35, 0.12, 0.3, 0.2, 3, 2), tissue(0xe8c86a)); sat(plt, Math.PI / 2, '血小板', '骨髓巨核細胞剝下的碎片，負責止血與凝血。點擊進入「血小板與凝血」。', 'platelet');
    const beta = new T.Mesh(blob(0.6, 0.55, 0.6, 0.08, 2, 5), tissue(0x9ad0a0)); sat(beta, (5 * Math.PI) / 4, '胰島 β 細胞', '胰臟裡分泌胰島素、調控血糖的細胞。點擊進入「胰島 β 細胞與胰島素」。', 'beta');
    const spm = new T.Group(); spm.add(new T.Mesh(new T.SphereGeometry(1, 20, 14).scale(0.28, 0.18, 0.1), tissue(0xe8e0f0)));
    spm.add(tubeMesh([[-0.25, 0, 0], [-0.8, 0.12, 0], [-1.4, -0.12, 0], [-2.0, 0.1, 0]], 0.03, tissue(0xe8e4f4), 30, 5));
    sat(spm, (3 * Math.PI) / 2, '精子', '人體最小的細胞之一，只帶 23 條染色體和推進用的鞭毛。點擊進入「細胞分裂與精卵生成」。', 'gamete');
    const egg = new T.Group(); egg.add(new T.Mesh(new T.SphereGeometry(0.75, 28, 20), tissue(0xfff2e0, { sheen: 0.6 })));
    egg.add(new T.Mesh(new T.SphereGeometry(0.88, 28, 20), tissue(0xe8e0ff, { opacity: 0.3 })));
    sat(egg, (7 * Math.PI) / 4, '卵子', '人體最大的細胞，帶著大量細胞質和養分。點擊進入「細胞分裂與精卵生成」。', 'gamete');

    const steps = [
      { title: '細胞：生命的基本單位', text: '人體約由 37 兆個細胞組成，分成 200 多種。雖然形狀與功能差很多，大多數細胞都有相同的基本構造：細胞膜、細胞質、細胞核和各種「胞器」。中間是一個剖開一半的典型動物細胞（直徑約 10～30 微米），外圈是幾種特化細胞。',
        focus: ['細胞膜', '細胞核'], cam: { pos: [0, 3.0, 18.5], target: [0, 0, 0] } },
      { title: '細胞核與基因', text: '細胞核收著 46 條染色體，也就是全部的 DNA。需要某個蛋白質時，對應的基因先在核內被轉錄成 mRNA，經核孔出去，再由核糖體（藍色小點，附著在粗糙內質網上或游離在細胞質中）轉譯成蛋白質。點擊細胞核可進入「DNA 的運作」。',
        focus: ['細胞核', '核糖體', '內質網'], cam: { pos: [-0.4, 1.0, 6.5], target: [-0.4, 0.2, -0.3] } },
      { title: '蛋白質的加工與運送', text: '粗糙內質網一邊合成一邊把蛋白質摺疊好，用小囊泡送到高基氏體；高基氏體像郵局一樣修飾、分類、包裝，再送到細胞膜分泌出去，或送往溶體。溶體裝著消化酵素，負責分解老舊胞器與入侵者。',
        focus: ['內質網', '高基氏體', '溶體'], cam: { pos: [2.6, 0.4, 6.4], target: [0.8, -0.3, 0] } },
      { title: '能量與邊界', text: '粒線體把葡萄糖和氧氣轉成 ATP，供應細胞所有活動；細胞膜決定什麼可以進出。一個細胞可以有數百到數千個粒線體，心肌細胞的體積約 30% 都是粒線體。點擊它們可進入「細胞膜運輸與粒線體」。',
        focus: ['粒線體', '細胞膜'], cam: { pos: [0.5, 2.8, 8.5], target: [0, 0, 0] } },
      { title: '特化的細胞', text: '同一套 DNA，開啟不同的基因，就長成形狀功能截然不同的細胞：運氧的紅血球、防衛的白血球、止血的血小板、傳遞電訊號的神經元、會收縮的肌肉細胞、調控血糖的 β 細胞，以及負責生殖的精子與卵子。點擊外圈的細胞進入各自的章節。目錄最下方的「即將加入」會陸續補上，最終目標是收錄人體所有種類的細胞。',
        focus: ['紅血球', '白血球', '血小板', '神經元', '肌肉細胞', '胰島 β 細胞', '精子', '卵子'], cam: { pos: [0, 7, 19], target: [0, 0, 0] } },
    ];

    return {
      root, steps,
      update(dt, s) {
        ring.rotation.y = s.t * 0.06;
        sats.forEach((o, i) => { o.rotation.y = s.t * (0.3 + i * 0.05); o.rotation.x = Math.sin(s.t * 0.4 + i) * 0.3; });
        mitoL.forEach((m, i) => { m.rotation.z += dt * 0.2 * (i % 2 ? 1 : -1); });
        nucG.scale.setScalar(1 + 0.01 * Math.sin(s.t * 2));
      },
    };
  },
};
