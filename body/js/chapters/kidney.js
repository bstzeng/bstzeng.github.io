// 腎臟
import { THREE, C, V, curve, tissue, glow, organic, fbm, varTube, tubeMesh, flow, rng, smooth, clamp } from '../util.js';

export default {
  build({ part }) {
    const T = THREE, root = new T.Group(), R = rng(11);
    const clip = [new T.Plane(V(0, 0, -1), 0)];

    // ---- 腎臟剖面 ----
    const K = new T.Group(); K.position.set(-3.5, 0, 0); root.add(K);
    const bean = (s) => organic(new T.SphereGeometry(1, 72, 54), (v) => {
      if (v.x > 0) v.x *= 1 - 0.55 * Math.exp(-v.y * v.y / 0.12);
      const n = fbm(v.x * 2 + 3, v.y * 2, v.z * 2, 2) - 0.5; v.multiplyScalar(1 + n * 0.04);
      v.set(v.x * 0.85 * s, v.y * 1.4 * s, v.z * 0.55 * s);
    });
    const cortex = new T.Mesh(bean(1), tissue(0x9e4237, { side: T.DoubleSide, clip, rough: 0.5, coat: 0.5 })); K.add(cortex);
    part(cortex, '皮質', '腎臟外層約 1 公分厚的區域，腎絲球和曲小管都位在這裡，顏色因血流豐富而偏紅。', { at: [-0.7, 0.6, -0.1] });
    const caps = new T.Mesh(bean(1.015), tissue(0xd9b9a8, { side: T.BackSide, clip, opacity: 0.6 })); K.add(caps);
    const pyr = new T.Group(); K.add(pyr);
    const P0 = V(0.42, 0, 0);
    for (let i = 0; i < 7; i++) {
      const a = (-0.72 + (i / 6) * 1.44) * Math.PI / 2 * 1.15, dir = V(-Math.cos(a), Math.sin(a) * 1.25, 0).normalize();
      const geo = new T.ConeGeometry(0.24, 0.62, 24, 1); geo.scale(1, 1, 0.75);
      const m = new T.Mesh(geo, tissue(0x6d2523, { clip, rough: 0.7 })); m.position.copy(P0).addScaledVector(dir, 0.62);
      m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().negate()); pyr.add(m);
      pyr.add(tubeMesh([P0.clone().addScaledVector(dir, 0.3), P0.clone().addScaledVector(dir, 0.08)], 0.07, tissue(0xf0dfae, { clip }), 6, 10));
    }
    part(pyr, '腎錐體', '髓質由 8～18 個錐形的腎錐體組成，裡面是平行排列的亨利氏環與集尿管，所以有條紋。尖端（腎乳頭）把尿液滴進腎盞。', { at: [-0.25, -0.5, 0] });
    const pelvis = new T.Group(); K.add(pelvis);
    const pm = tissue(0xf0dfae, { clip, rough: 0.45, coat: 0.5 });
    const pel = new T.Mesh(new T.SphereGeometry(0.3, 32, 24), pm); pel.scale.set(0.9, 1.3, 0.7); pel.position.copy(P0); pelvis.add(pel);
    const ureterC = curve([[0.5, -0.12, 0], [0.85, -0.6, 0], [0.95, -1.4, 0], [1.0, -2.6, 0]]);
    pelvis.add(new T.Mesh(varTube(ureterC, (u) => 0.16 - 0.08 * smooth(u * 3), 40, 12), pm));
    part(pelvis, '腎盂與輸尿管', '尿液從腎盞匯集到漏斗狀的腎盂，再由約 25～30 公分長的輸尿管靠蠕動送到膀胱。', { at: [0.9, -1.2, 0] });
    const vess = new T.Group(); K.add(vess);
    const artC = curve([[1.9, 0.45, -0.1], [1.0, 0.35, -0.05], [0.55, 0.2, 0]]), veinC = curve([[0.55, -0.02, -0.05], [1.0, 0.05, -0.12], [1.9, 0.1, -0.2]]);
    vess.add(new T.Mesh(varTube(artC, 0.1, 20, 12), tissue(C.artery, { clip })), new T.Mesh(varTube(veinC, 0.12, 20, 12), tissue(C.vein, { clip })));
    for (let i = 0; i < 6; i++) {
      const a = (-0.62 + (i / 5) * 1.24) * Math.PI / 2 * 1.15 + 0.12, dir = V(-Math.cos(a), Math.sin(a) * 1.25, 0).normalize();
      const end = P0.clone().addScaledVector(dir, 0.98), mid = P0.clone().addScaledVector(dir, 0.55);
      vess.add(tubeMesh([V(0.55, 0.2, 0), mid, end, end.clone().add(V(-dir.y * 0.25, dir.x * 0.25, 0))], 0.03, tissue(C.artery, { clip }), 20, 6));
    }
    part(vess, '腎動脈與腎靜脈', '腎動脈直接從腹主動脈分出，每分鐘送進約 1.2 公升血液（心輸出量的 20%）；淨化後的血液由腎靜脈送回下腔靜脈。', { at: [1.5, 0.3, 0] });
    const kArt = flow(artC, { count: 10, size: 0.05, mat: tissue(C.oxy), seed: 2 }), kVein = flow(veinC, { count: 10, size: 0.05, mat: tissue(0x5d4aa0), seed: 3 }), urine = flow(ureterC, { count: 8, size: 0.05, mat: glow(0xffe27a, 1.2), seed: 4 });
    K.add(kArt, kVein, urine);

    // ---- 腎元放大 ----
    const N = new T.Group(); N.position.set(2.6, 0, 0); root.add(N);
    const G = V(-1.2, 1.6, 0);
    const bc = new T.Mesh(new T.SphereGeometry(0.55, 40, 30), tissue(0xf3e5cf, { opacity: 0.28, side: T.DoubleSide })); bc.position.copy(G); bc.renderOrder = 3; N.add(bc);
    part(bc, '鮑氏囊', '包住腎絲球的杯狀囊，接住從血管濾出來的液體（原尿），導入腎小管。');
    const tuftPts = []; const p = G.clone().add(V(-0.3, 0.1, 0));
    for (let i = 0; i < 34; i++) { p.add(V(R() - .5, R() - .5, R() - .5).multiplyScalar(0.28)); const d = p.clone().sub(G); if (d.length() > 0.33) p.copy(G).add(d.setLength(0.3)); tuftPts.push(p.clone()); }
    const tuftC = curve(tuftPts);
    const glom = new T.Group(); N.add(glom);
    glom.add(new T.Mesh(varTube(tuftC, 0.05, 260, 8), tissue(0xc7363b, { coat: 0.6 })));
    const affC = curve([[-2.6, 2.4, 0], [-1.9, 2.05, 0], [tuftPts[0].x, tuftPts[0].y, tuftPts[0].z]]);
    const effC = curve([tuftPts[33], [-1.65, 1.15, 0.3], [-1.0, 1.2, 0.5], [-0.3, 1.05, 0.5], [0.15, 0.2, 0.5], [0.25, -2.4, 0.45], [0.65, -2.95, 0.45], [1.05, -2.3, 0.45], [1.1, 0.4, 0.5], [0.4, 0.5, 0.65], [-1.0, -0.2, 0.5], [-2.6, -0.6, 0.4]]);
    glom.add(new T.Mesh(varTube(affC, 0.08, 20, 10), tissue(C.artery)));
    part(glom, '腎絲球', '一團纏繞的微血管球。入球小動脈粗、出球小動脈細，讓裡面維持較高血壓，把血漿往外「擠」過濾膜。每分鐘兩顆腎共過濾約 125 毫升。');
    const pc = new T.Mesh(varTube(effC, 0.045, 300, 8), tissue(0x9b4a7e, { opacity: 0.7 })); N.add(pc);
    part(pc, '管周微血管', '出球小動脈接著分成包圍腎小管的微血管網，把再吸收回來的水、葡萄糖和鹽帶回血液。', { at: [-0.6, 1.15, 0.5] });
    // 腎小管各段
    const seg = (pts, r, color, name, desc) => { const c = curve(pts); const m = new T.Mesh(varTube(c, r, 140, 10), tissue(color, { coat: 0.4, opacity: 0.88 })); m.renderOrder = 2; N.add(m); part(m, name, desc); return { c, len: c.getLength() }; };
    const s1 = seg([[-1.2, 1.05, 0], [-0.9, 0.85, 0.05], [-0.55, 1.25, -0.1], [-0.25, 0.85, 0.12], [0.05, 1.22, -0.05], [0.3, 0.8, 0]], 0.1, 0xe6b266, '近曲小管', '腎小管的第一段，細胞表面有密密的微絨毛。原尿中約 65% 的水和鈉、100% 的葡萄糖和胺基酸在這裡被收回。');
    const s2 = seg([[0.3, 0.8, 0], [0.33, -0.6, 0], [0.38, -2.45, 0], [0.62, -2.8, 0], [0.86, -2.45, 0], [0.9, -0.6, 0], [0.92, 0.6, 0]], 0.08, 0x7fb3db, '亨利氏環', 'U 形的管子深入髓質：下行段只讓水出去，上行段只把鹽打出去。這種「逆流倍增」機制讓髓質越深越鹹，是濃縮尿液的關鍵。');
    const s3 = seg([[0.92, 0.6, 0], [0.75, 1.3, 0], [0.1, 1.75, -0.15], [-0.55, 2.0, 0], [0.4, 2.3, 0.05], [1.3, 2.05, 0], [1.9, 1.7, 0]], 0.085, 0xb6d07a, '遠曲小管', '經過腎絲球旁邊（偵測鹽濃度、調節血壓），在醛固酮等激素控制下微調鈉、鉀與酸鹼平衡。');
    const s4 = seg([[1.9, 1.7, 0], [1.95, 0.5, 0], [2.0, -1.5, 0], [2.0, -3.3, 0]], 0.13, 0xd2a0d2, '集尿管', '多條腎元的遠曲小管匯入集尿管。抗利尿激素（ADH）決定管壁打開多少「水通道」，把水吸回鹹鹹的髓質中。');
    const tube = [s1, s2, s3, s4]; const tubeLen = tube.reduce((a, t) => a + t.len, 0);
    const tubeAt = (u, out) => { let d = u * tubeLen; for (const t of tube) { if (d <= t.len) return t.c.getPointAt(Math.max(0, d / t.len), out); d -= t.len; } return s4.c.getPointAt(1, out); };
    const b1 = s1.len / tubeLen, b2 = b1 + s2.len / tubeLen, b3 = b2 + s3.len / tubeLen;
    // 血流
    const bAff = flow(affC, { count: 8, size: 0.05, mat: tissue(C.oxy), seed: 6 }), bTuft = flow(tuftC, { count: 40, size: 0.04, mat: tissue(C.oxy), seed: 7 }), bEff = flow(effC, { count: 50, size: 0.04, mat: tissue(0xa04070), seed: 8 });
    N.add(bAff, bTuft, bEff);
    // 濾液粒子：水、葡萄糖、鈉、尿素
    const TYPES = [
      { c: 0x8fd8ff, abs: () => { const r = R(); return r < 0.65 ? b1 * R() : r < 0.8 ? b1 + (b2 - b1) * 0.45 * R() : r < 0.97 ? b3 + (1 - b3) * R() * 0.9 : 2; } },
      { c: 0xffa94d, abs: () => b1 * (0.1 + R() * 0.8) },
      { c: 0xf4f4f4, abs: () => { const r = R(); return r < 0.65 ? b1 * R() : r < 0.9 ? b1 + (b2 - b1) * (0.55 + 0.45 * R()) : r < 0.97 ? b2 + (b3 - b2) * R() : 2; } },
      { c: 0xffe14d, abs: () => R() < 0.45 ? b1 * R() : 2 },
    ];
    const FN = 64; const fm = new T.InstancedMesh(new T.SphereGeometry(0.045, 8, 6), glow(0xffffff, 1.3), FN); fm.frustumCulled = false; N.add(fm);
    const parts2 = Array.from({ length: FN }, (_, i) => { const ty = i % 4; fm.setColorAt(i, new T.Color(TYPES[ty].c)); return { ty, u: R(), abs: TYPES[ty].abs(), leave: -1, from: V(), start: R() * 1.5 }; });
    const dmy = new T.Object3D(), P = V();
    const respawn = (q) => { q.u = 0; q.abs = TYPES[q.ty].abs(); q.leave = -1; q.start = 0.6 + R() * 0.6; q.from.copy(G).add(V(R() - .5, R() - .5, R() - .5).multiplyScalar(0.5)); };
    parts2.forEach((q) => { q.from.copy(G); if (q.u > q.abs) q.u = q.abs * R(); });

    // 放大鏡
    const lg = new T.BufferGeometry().setFromPoints([V(-4.1, 0.9, 0), V(0.9, 1.6, 0)]);
    const line = new T.Line(lg, new T.LineDashedMaterial({ color: 0x9fdcd2, dashSize: 0.15, gapSize: 0.1, transparent: true, opacity: 0.6 })); line.computeLineDistances(); root.add(line);

    const steps = [
      { title: '腎臟概觀', text: '兩顆腎臟位於後腰、脊椎兩側，每顆約拳頭大小、150 公克。雖然只佔體重 0.5%，卻接收心臟輸出血量的約 20%。每天過濾約 180 公升血漿（全身血漿被洗約 60 次），最後只排出約 1.5 公升尿液。左邊是腎臟剖面，右邊是放大的單一腎元。',
        cam: { pos: [0, -0.2, 13.5], target: [0, -0.4, 0] } },
      { title: '剖面構造', text: '外層是紅色的皮質，內層是一個個錐形的腎錐體（髓質）。尿液從錐體尖端流進腎盞、腎盂，再經輸尿管送到膀胱。腎動脈從凹陷處（腎門）帶血進來，沿著錐體之間分支到皮質；淨化後的血由腎靜脈離開。',
        focus: ['皮質', '腎錐體', '腎盂與輸尿管', '腎動脈與腎靜脈'], cam: { pos: [-3.2, 0.2, 5.6], target: [-3.2, -0.2, 0] } },
      { title: '腎元：過濾單位', text: '每顆腎臟約有 100 萬個腎元：腎絲球＋鮑氏囊 → 近曲小管 → 亨利氏環 → 遠曲小管 → 集尿管。把一顆腎的腎小管全部接起來，長度約 50～60 公里。腎元壞掉無法再生，40 歲後每 10 年約減少 10%。',
        focus: ['腎絲球', '鮑氏囊', '近曲小管', '亨利氏環', '遠曲小管', '集尿管'], cam: { pos: [2.5, -0.3, 9], target: [2.5, -0.4, 0] } },
      { title: '腎絲球過濾', text: '血壓把水、葡萄糖、鹽類、尿素等小分子擠過三層過濾膜，進入鮑氏囊成為「原尿」；紅血球和大部分蛋白質太大，留在血管裡。所以尿中出現蛋白質（泡泡尿）或血，常代表過濾膜受損。',
        focus: ['腎絲球', '鮑氏囊'], cam: { pos: [1.7, 1.9, 3.4], target: [1.4, 1.5, 0] } },
      { title: '再吸收：把好東西拿回來', text: '原尿中約 99% 的水、幾乎 100% 的葡萄糖（橘）與胺基酸、大部分的鈉（白）都會被腎小管收回，進入旁邊的管周微血管；尿素（黃）則大多留下。血糖太高時葡萄糖收不完，就會出現在尿中——「糖尿病」名稱的由來。',
        focus: ['近曲小管', '管周微血管'], cam: { pos: [2.6, 1.3, 4.3], target: [2.4, 1.0, 0] } },
      { title: '濃縮尿液', text: '亨利氏環在髓質建立「越深越鹹」的濃度梯度；集尿管穿過這片鹹鹹的區域時，抗利尿激素（ADH）決定開多少水通道把水吸回去。喝水少 → ADH 多 → 尿液少而濃黃；喝水多 → ADH 少 → 尿液多而清淡。喝酒會抑制 ADH，所以會一直想上廁所。',
        focus: ['亨利氏環', '集尿管'], cam: { pos: [3.8, -1.4, 6], target: [3.4, -1.3, 0] } },
    ];

    return {
      root, steps,
      update(dt, s) {
        kArt.update(s.t * 0.3); kVein.update(s.t * 0.25); urine.update(s.t * 0.12);
        bAff.update(s.t * 0.35); bTuft.update(s.t * 0.05); bEff.update(s.t * 0.03);
        parts2.forEach((q, i) => {
          if (q.start > 0) { q.start -= dt; const k = 1 - clamp(q.start / 1.2); tubeAt(0, P); dmy.position.lerpVectors(q.from, P, smooth(k)); dmy.scale.setScalar(0.8); }
          else if (q.leave >= 0) { q.leave += dt; tubeAt(q.abs, P); dmy.position.copy(P).add(V(0, 0, q.leave * 0.6)); dmy.scale.setScalar(Math.max(0, 1 - q.leave)); if (q.leave > 1) respawn(q); }
          else { q.u += dt * 0.045; if (q.u >= q.abs) { q.u = q.abs; q.leave = 0; } if (q.u >= 1) respawn(q); tubeAt(Math.min(q.u, 1), P); dmy.position.copy(P); dmy.scale.setScalar(1); }
          dmy.updateMatrix(); fm.setMatrixAt(i, dmy.matrix);
        });
        fm.instanceMatrix.needsUpdate = true;
      },
    };
  },
};
