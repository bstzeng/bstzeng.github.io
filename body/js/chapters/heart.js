// 心臟與循環
import { THREE, C, V, curve, tissue, glow, blob, tubeMesh, flow, clamp, pulse, gauss, smooth } from '../util.js';

const PERIOD = 1.0; // 每次心跳（秒，中速）

export default {
  build({ part }) {
    const root = new THREE.Group();
    const T = THREE;

    // ---- 腔室 ----
    const chamber = (name, c, r, rot, color, seed, desc) => {
      const g = new T.Group(); g.position.set(...c);
      const m = new T.Mesh(blob(...r, 0.05, 1.6, seed), tissue(color, { opacity: 0.42, rough: 0.5, coat: 0.5, side: T.DoubleSide }));
      m.rotation.set(...rot); m.renderOrder = 2; g.add(m); root.add(g); part(g, name, desc); return g;
    };
    const RA = chamber('右心房', [-1.15, 0.55, 0.05], [0.7, 0.68, 0.62], [0, 0, 0.2], 0x8a4a5a, 1,
      '收集從全身回來的缺氧血（經上、下腔靜脈）。壁薄，收縮時把血推進右心室。竇房結就位在右心房上方。');
    const RV = chamber('右心室', [-0.45, -0.55, 0.38], [0.82, 1.08, 0.62], [0, 0, -0.25], 0x8f4552, 2,
      '把缺氧血經肺動脈打到肺部。肺循環壓力低，右心室壁約 3～5 毫米，比左心室薄得多。');
    const LA = chamber('左心房', [0.48, 0.78, -0.62], [0.7, 0.55, 0.6], [0, 0, 0], C.heart, 3,
      '接收從肺回來的含氧血（四條肺靜脈），經二尖瓣送入左心室。');
    const LV = chamber('左心室', [0.55, -0.62, -0.12], [0.85, 1.28, 0.85], [0, 0, 0.38], C.heart, 4,
      '心臟最強壯的腔室，壁厚約 1～1.5 公分，把含氧血打進主動脈送往全身，收縮壓約 120 mmHg。');

    // ---- 血管 ----
    const vessel = (name, pts, r, color, desc, o = {}) => {
      const m = tubeMesh(pts, r, tissue(color, { rough: 0.45, coat: 0.6, opacity: o.opacity ?? 0.8 }), 80, 16);
      m.renderOrder = 1; root.add(m); if (name) part(m, name, desc, o); return m;
    };
    vessel('上腔靜脈', [[-1.25, 2.7, 0], [-1.25, 1.9, 0.02], [-1.2, 1.15, 0.05]], 0.24, C.vein, '把頭、頸、上肢的缺氧血送回右心房。');
    vessel('下腔靜脈', [[-1.15, -1.7, -0.12], [-1.15, -0.8, -0.05], [-1.15, 0.0, 0.05]], 0.26, C.vein, '人體最粗的靜脈，把下半身的缺氧血送回右心房。');
    vessel('肺動脈', [[-0.25, 0.25, 0.62], [-0.1, 1.0, 0.62], [0.0, 1.55, 0.5], [0.8, 1.85, 0.3], [1.7, 1.85, 0.05]], 0.23, 0x4a62b8,
      '從右心室出發，把缺氧血送往肺。它是全身唯一流著缺氧血的動脈。');
    vessel(null, [[0.0, 1.55, 0.5], [-0.8, 1.7, 0.0], [-1.7, 1.7, -0.35]], 0.2, 0x4a62b8);
    const aortaPts = [[0.15, 0.25, 0.02], [0.08, 1.0, 0.1], [0.0, 1.9, 0.05], [-0.15, 2.45, -0.3], [0.3, 2.55, -0.75], [0.6, 1.8, -1.0], [0.65, 0.4, -1.05], [0.65, -1.9, -1.05]];
    vessel('主動脈', aortaPts, 0.26, C.artery, '人體最大的動脈，直徑約 2.5 公分。從左心室出發，先向上形成主動脈弓，分出供應頭部與手臂的分支，再沿脊椎往下。');
    for (const [a, b] of [[[-0.1, 2.5, -0.35], [-0.3, 3.3, -0.3]], [[0.08, 2.58, -0.5], [0.05, 3.35, -0.55]], [[0.25, 2.55, -0.68], [0.45, 3.3, -0.75]]]) vessel(null, [a, b], 0.09, C.artery);
    const pv = new T.Group(); root.add(pv);
    for (const [a, b] of [[[1.7, 1.0, -0.55], [0.95, 0.85, -0.6]], [[1.6, 0.55, -0.8], [0.95, 0.65, -0.75]], [[-0.6, 1.0, -0.9], [0.05, 0.85, -0.7]], [[-0.6, 0.55, -1.0], [0.05, 0.62, -0.82]]]) {
      pv.add(tubeMesh([a, b], 0.12, tissue(C.artery, { coat: 0.6, opacity: 0.85 }), 12, 12));
    }
    part(pv, '肺靜脈', '四條肺靜脈把在肺裡充飽氧氣的血送回左心房。它是唯一流著含氧血的靜脈。');
    // 冠狀動脈
    const cor = new T.Group(); root.add(cor);
    for (const pts of [[[0.1, 0.3, 0.3], [0.2, -0.2, 0.95], [0.1, -1.0, 1.0], [0.25, -1.6, 0.6]], [[0.1, 0.3, 0.3], [-0.4, 0.15, 0.95], [-1.0, -0.4, 0.85], [-0.9, -1.2, 0.5]], [[0.2, 0.3, 0.2], [0.9, 0.05, 0.55], [1.25, -0.6, 0.2], [1.1, -1.3, -0.3]]]) {
      cor.add(tubeMesh(pts, 0.04, tissue(0xd0453f, { coat: 0.7 }), 40, 8));
    }
    part(cor, '冠狀動脈', '包在心臟表面、供應心肌本身養分的動脈。如果被血栓塞住，下游心肌缺氧壞死，就是心肌梗塞。', { label: false });

    // ---- 瓣膜 ----
    const valves = [];
    const valve = (name, pos, toward, r, n, color, desc, kind) => {
      const g = new T.Group(); g.position.set(...pos); g.lookAt(V(...toward)); root.add(g);
      const ring = new T.Mesh(new T.TorusGeometry(r, 0.025, 8, 32), tissue(0xf1e2c8, { rough: 0.6 })); g.add(ring);
      const leaves = [];
      for (let i = 0; i < n; i++) {
        const box = new T.Group(); box.rotation.z = (i / n) * Math.PI * 2; g.add(box);
        const span = n === 3 ? Math.PI * 2 / 3 : Math.PI;
        const piv = new T.Group(); piv.position.y = r * 0.65; box.add(piv);
        const geo = new T.CircleGeometry(r * 0.97, 20, Math.PI / 2 - span / 2, span);
        const leaf = new T.Mesh(geo, tissue(0xf3e6d6, { opacity: 0.85, side: T.DoubleSide, rough: 0.7 })); leaf.position.y = -r * 0.65; piv.add(leaf); leaves.push(piv);
      }
      valves.push({ kind, leaves, open: 0 }); part(g, name, desc);
    };
    valve('三尖瓣', [-0.82, 0.02, 0.3], [-0.5, -0.7, 0.42], 0.24, 3, 0, '右心房與右心室之間的房室瓣，有三片瓣葉。心室收縮時關閉，防止血液逆流回心房。', 'av');
    valve('二尖瓣', [0.5, 0.15, -0.35], [0.7, -0.9, -0.12], 0.24, 2, 0, '左心房與左心室之間的房室瓣，兩片瓣葉，形狀像主教的帽子，又稱僧帽瓣。', 'av');
    valve('肺動脈瓣', [-0.22, 0.42, 0.62], [-0.1, 1.2, 0.62], 0.2, 3, 0, '右心室出口的半月瓣。心室收縮時被推開，舒張時關閉，發出第二心音的一部分。', 'sl');
    valve('主動脈瓣', [0.14, 0.4, 0.04], [0.08, 1.2, 0.1], 0.21, 3, 0, '左心室出口的半月瓣，三片口袋狀瓣葉。冠狀動脈的開口就在它上方。', 'sl');

    // ---- 電傳導系統 ----
    const SA = V(-1.05, 1.05, 0.42), AV = V(-0.38, 0.12, 0.22);
    const sa = new T.Mesh(new T.SphereGeometry(0.09, 16, 12), tissue(C.nerve, { emissive: 0x5a4300 })); sa.position.copy(SA); root.add(sa);
    part(sa, '竇房結', '天然的心律調節器。這群特化細胞會自己慢慢去極化、定時放電（每分鐘約 60～100 次），每一次心跳都從這裡開始。');
    const avn = new T.Mesh(new T.SphereGeometry(0.08, 16, 12), tissue(C.nerve, { emissive: 0x5a4300 })); avn.position.copy(AV); root.add(avn);
    part(avn, '房室結', '心房與心室之間唯一的電通道。訊號在這裡延遲約 0.1 秒，讓心房先收縮完、心室再收縮。');
    const atrialPath = curve([SA, [-1.2, 0.6, 0.55], [-0.8, 0.3, 0.4], AV]);
    const hisL = curve([AV, [-0.05, -0.25, 0.3], [0.2, -0.9, 0.35], [0.35, -1.55, 0.3], [0.9, -1.3, 0.0]]);
    const hisR = curve([AV, [-0.15, -0.3, 0.45], [-0.35, -0.95, 0.6], [-0.55, -1.4, 0.55], [-1.0, -0.9, 0.5]]);
    const his = new T.Group(); root.add(his);
    for (const c of [hisL, hisR]) his.add(tubeMesh(c, 0.025, tissue(C.nerve, { emissive: 0x3a2b00 }), 60, 6));
    his.add(tubeMesh(atrialPath, 0.015, tissue(C.nerve, { emissive: 0x3a2b00, opacity: 0.6 }), 40, 6));
    part(his, '希氏束與浦金氏纖維', '訊號離開房室結後，沿中膈裡的希氏束分成左右束支，再經浦金氏纖維迅速擴散到整個心室，讓心室從心尖往上「擠牙膏式」收縮。');
    const spark = new T.Mesh(new T.SphereGeometry(0.11, 16, 12), glow(0xfff1a0, 2.2)); root.add(spark);
    const halo = new T.Mesh(new T.SphereGeometry(0.12, 16, 12), glow(0xffe680, 1.8, 0.5)); halo.position.copy(SA); root.add(halo);
    const sparks2 = [0, 1].map(() => { const m = new T.Mesh(new T.SphereGeometry(0.09, 12, 10), glow(0xfff1a0, 2.2)); root.add(m); return m; });

    // ---- 血流 ----
    const deoxyCol = new T.Color(0x4b3d8f), oxyCol = new T.Color(0xe0302c);
    const paths = [
      { c: curve([[-1.25, 2.7, 0], [-1.2, 1.3, 0.05], [-1.1, 0.55, 0.1], [-0.82, 0.02, 0.3], [-0.55, -0.75, 0.42], [-0.35, -0.3, 0.55], [-0.22, 0.42, 0.62], [-0.1, 1.0, 0.62], [0.0, 1.55, 0.5], [0.8, 1.85, 0.3], [1.7, 1.85, 0.05]]), col: deoxyCol },
      { c: curve([[-1.15, -1.7, -0.12], [-1.15, -0.2, 0.05], [-1.1, 0.5, 0.1], [-0.82, 0.02, 0.3], [-0.55, -0.85, 0.42], [-0.35, -0.3, 0.55], [-0.22, 0.42, 0.62], [-0.1, 1.0, 0.62], [0.0, 1.55, 0.5], [-0.8, 1.7, 0.0], [-1.7, 1.7, -0.35]]), col: deoxyCol },
      { c: curve([[1.7, 1.0, -0.55], [0.5, 0.8, -0.62], [0.5, 0.15, -0.35], [0.75, -0.95, -0.12], [0.35, -0.35, 0.0], [0.14, 0.4, 0.04], ...aortaPts.slice(1)]), col: oxyCol },
      { c: curve([[-0.6, 1.0, -0.9], [0.45, 0.75, -0.62], [0.5, 0.15, -0.35], [0.65, -1.05, -0.1], [0.3, -0.35, 0.0], [0.14, 0.4, 0.04], ...aortaPts.slice(1)]), col: oxyCol },
    ];
    const cellGeo = new T.SphereGeometry(0.055, 8, 6); cellGeo.scale(1, 0.45, 1);
    const flows = paths.map((p, i) => { const f = flow(p.c, { count: 70, geo: cellGeo, mat: tissue(p.col, { rough: 0.4 }), spread: 0.06, seed: 11 + i }); root.add(f); return f; });
    let flowP = 0;

    root.rotation.y = -0.15;

    const steps = [
      { title: '心臟概觀', text: '心臟是一個約拳頭大小的肌肉幫浦，重約 250～350 公克，分成右心房、右心室、左心房、左心室四個腔室。右半邊處理從全身回來的缺氧血（藍紫色），左半邊處理從肺回來的含氧血（紅色），兩邊被中膈完全隔開。心臟每天跳動約 10 萬次，打出約 7,000 公升的血液。',
        focus: ['右心房', '右心室', '左心房', '左心室'], cam: { pos: [0.8, 0.8, 10.5], target: [0, 0.2, 0] } },
      { title: '電訊號從竇房結出發', text: '每一次心跳都從右心房上方的「竇房結」開始：它會自己定時放電，是天然的節律器。電訊號先擴散到兩個心房，接著在「房室結」停頓約 0.1 秒，讓心房有時間把血擠完，再沿著希氏束、浦金氏纖維快速傳到整個心室。黃色光點就是電訊號。',
        focus: ['竇房結', '房室結', '希氏束與浦金氏纖維'], cam: { pos: [-1.9, 0.3, 6.6], target: [-0.4, -0.1, 0.3] } },
      { title: '心房收縮', text: '心房收縮，把最後約 20～30% 的血液推進心室。這時房室瓣（三尖瓣、二尖瓣）是打開的，出口的半月瓣則關閉。右上角心電圖的小「P 波」就是心房的電活動。',
        focus: ['右心房', '左心房', '三尖瓣', '二尖瓣'], cam: { pos: [-0.6, 1.7, 7.8], target: [-0.2, 0.3, 0] } },
      { title: '心室收縮', text: '電訊號傳到心室，心室開始收縮、壓力上升：房室瓣先被推關（第一心音「咚」），接著肺動脈瓣與主動脈瓣被頂開，血液射出。左心室要把血打到全身，收縮壓約 120 mmHg；右心室只需打到肺，約 25 mmHg。心電圖上高聳的 QRS 波就是心室的電活動。',
        focus: ['右心室', '左心室', '肺動脈瓣', '主動脈瓣'], cam: { pos: [1.4, -0.2, 7.8], target: [0.1, -0.2, 0] } },
      { title: '舒張與充血', text: '心室放鬆、壓力下降，半月瓣關閉（第二心音「搭」），房室瓣再度打開，血液從靜脈經心房流入心室，為下一次收縮做準備。心電圖的 T 波代表心室再極化（電位恢復）。心肌自己的血液（冠狀動脈）主要就在舒張期流入。',
        focus: ['三尖瓣', '二尖瓣', '冠狀動脈'], cam: { pos: [0.8, 0.8, 10.5], target: [0, 0.2, 0] } },
      { title: '肺循環', text: '右心室 → 肺動脈 → 肺部微血管（排出二氧化碳、吸入氧氣）→ 肺靜脈 → 左心房。注意：肺動脈裡流的是缺氧血，肺靜脈裡流的是含氧血——動脈與靜脈是依「離開或回到心臟」來命名，不是看含氧量。',
        focus: ['肺動脈', '肺靜脈', '右心室', '左心房'], cam: { pos: [0.2, 3.8, 9.2], target: [0, 0.8, 0] } },
      { title: '體循環', text: '左心室 → 主動脈 → 全身動脈 → 微血管（交換氧氣與養分）→ 靜脈 → 上、下腔靜脈 → 右心房。血液繞全身一圈只需約 1 分鐘；全身血管接起來約 10 萬公里長，可以繞地球兩圈半。',
        focus: ['主動脈', '上腔靜脈', '下腔靜脈', '左心室'], cam: { pos: [5.6, 1.2, 8.6], target: [0, 0.3, -0.3] } },
    ];

    // 心電圖（以週期相位 0..1 表示）
    const ecg = (q) => 0.13 * gauss(q, 0.07, 0.02) - 0.1 * gauss(q, 0.185, 0.006) + 1.0 * gauss(q, 0.2, 0.008) - 0.25 * gauss(q, 0.215, 0.007) + 0.28 * gauss(q, 0.45, 0.04);
    let phase = 0;

    return {
      root, steps,
      graph: { title: '心電圖（ECG）', min: -0.4, max: 1.1, value: () => ecg(phase), fmt: () => `心率 60 次／分 · ${phase < 0.18 ? '心房收縮' : phase < 0.52 ? '心室收縮' : '舒張期'}`, color: '#7cf0a0' },
      update(dt, s) {
        phase = (s.t / PERIOD) % 1;
        const atr = pulse(phase, 0.04, 0.2), ven = pulse(phase, 0.2, 0.52);
        for (const a of [RA, LA]) a.scale.setScalar(1 - 0.12 * atr);
        for (const v of [RV, LV]) v.scale.set(1 - 0.1 * ven, 1 - 0.14 * ven, 1 - 0.1 * ven);
        const avOpen = phase < 0.19 || phase > 0.56 ? 1 : 0, slOpen = phase > 0.22 && phase < 0.5 ? 1 : 0;
        for (const v of valves) {
          const target = v.kind === 'av' ? avOpen : slOpen; v.open += (target - v.open) * Math.min(1, dt * 18);
          v.leaves.forEach((l) => { l.rotation.x = -v.open * 1.15; });
        }
        // 電訊號
        if (phase < 0.12) { spark.visible = true; atrialPath.getPointAt(phase / 0.12, spark.position); }
        else if (phase < 0.17) { spark.visible = true; spark.position.copy(AV); }
        else spark.visible = false;
        const vq = (phase - 0.17) / 0.06;
        sparks2.forEach((m, i) => { m.visible = vq >= 0 && vq <= 1; if (m.visible) (i ? hisR : hisL).getPointAt(clamp(vq), m.position); });
        const fl = gauss(phase, 0.01, 0.03); halo.scale.setScalar(0.5 + 2.2 * fl); halo.material.opacity = 0.15 + 0.7 * fl;
        // 血流：心室收縮時流得快
        flowP += dt * (0.05 + 0.22 * ven + 0.08 * atr);
        flows.forEach((f) => f.update(flowP));
      },
    };
  },
};
