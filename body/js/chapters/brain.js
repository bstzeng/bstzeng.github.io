// 腦與神經
import { THREE, C, V, curve, tissue, glow, organic, fbm, varTube, tubeMesh, rng, clamp, smooth } from '../util.js';

const RX = 0.68, RY = 0.78, RZ = 1.0, OFF = 0.2;

export default {
  build({ part }) {
    const T = THREE, root = new T.Group(), R = rng(3);

    // ---- 大腦半球（依位置分成四葉）----
    const lobeNames = ['額葉', '頂葉', '顳葉', '枕葉'];
    const lobeDesc = {
      '額葉': '最大的腦葉，位於前額後方。負責計畫、決策、專注、情緒控制與人格；後緣的「初級運動皮質」直接指揮全身隨意肌。',
      '頂葉': '位於頭頂。前緣的「體感覺皮質」處理觸覺、溫度、痛覺與身體位置；也負責空間感、計算與整合各種感覺。',
      '顳葉': '位於耳朵上方。處理聽覺、理解語言（韋尼克區），內側的海馬迴是形成新記憶的關鍵，杏仁核則參與恐懼等情緒。',
      '枕葉': '位於後腦勺，是視覺中樞。分析眼睛傳來的形狀、顏色、動作與深度。',
    };
    const lobeGroups = Object.fromEntries(lobeNames.map((n) => [n, new T.Group()]));
    const brainMats = [];
    const classify = (nx, ny, nz) => nz < -0.62 ? 3 : (ny < -0.05 - 0.22 * nz && nz > -0.62 && nz < 0.5) ? 2 : nz > 0.05 - 0.22 * ny ? 0 : 1;
    for (const side of [-1, 1]) {
      const gv = [];
      const g = organic(new T.SphereGeometry(1, 140, 100), (v, i) => {
        let { x, y, z } = v;
        if (x * side < 0) x *= 0.22;
        if (y < -0.35) y = -0.35 + (y + 0.35) * 0.5;
        if (z > 0 && z < 0.75 && y < 0) y -= 0.12 * Math.sin(z / 0.75 * Math.PI) * clamp(x * side * 2);
        const n = fbm(x * 5.2 + side * 11, y * 5.2, z * 5.2, 3), ridge = 1 - Math.abs(n * 2 - 1);
        let gr = Math.pow(ridge, 5);
        const lat = y + 0.05 + 0.22 * z, cen = z - 0.05 + 0.22 * y, lateral = Math.abs(x * side) > 0.35;
        if (z > -0.62 && z < 0.55 && lateral) gr = Math.max(gr, 1.6 * Math.max(0, 1 - Math.abs(lat) / 0.05));
        if (lat > 0 && y > -0.2) gr = Math.max(gr, 1.5 * Math.max(0, 1 - Math.abs(cen) / 0.04));
        if (y > -0.3) gr = Math.max(gr, 1.3 * Math.max(0, 1 - Math.abs(z + 0.62) / 0.035));
        gv[i] = gr;
        const k = 1 - 0.085 * gr + 0.012 * (n - 0.5);
        v.set(x * k * RX + side * OFF, y * k * RY, z * k * RZ);
      });
      const cols = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < gv.length; i++) { const d = 1 - 0.55 * Math.min(1, gv[i]); cols[i * 3] = d; cols[i * 3 + 1] = d * 0.93; cols[i * 3 + 2] = d * 0.93; }
      g.setAttribute('color', new T.BufferAttribute(cols, 3));
      const pos = g.attributes.position, idx = g.index.array, buckets = [[], [], [], []], a = V(), b = V(), c = V();
      for (let i = 0; i < idx.length; i += 3) {
        a.fromBufferAttribute(pos, idx[i]); b.fromBufferAttribute(pos, idx[i + 1]); c.fromBufferAttribute(pos, idx[i + 2]);
        const m = a.add(b).add(c).multiplyScalar(1 / 3);
        buckets[classify((m.x - side * OFF) / RX, m.y / RY, m.z / RZ)].push(idx[i], idx[i + 1], idx[i + 2]);
      }
      buckets.forEach((list, k) => {
        const sg = new T.BufferGeometry(); sg.setAttribute('position', pos); sg.setAttribute('normal', g.attributes.normal); sg.setAttribute('color', g.attributes.color); sg.setIndex(list);
        const mat = tissue(C.brain, { rough: 0.55, sheen: 0.5, coat: 0.25, vc: true }); mat.transparent = true; brainMats.push(mat);
        lobeGroups[lobeNames[k]].add(new T.Mesh(sg, mat));
      });
    }
    const lobeAt = { '額葉': [0.6, 0.35, 0.65], '頂葉': [0.55, 0.62, -0.35], '顳葉': [0.72, -0.35, 0.1], '枕葉': [0.4, 0.05, -0.95] };
    lobeNames.forEach((n) => { root.add(lobeGroups[n]); part(lobeGroups[n], n, lobeDesc[n], { at: lobeAt[n] }); });

    // ---- 小腦、腦幹、脊髓 ----
    const cb = new T.Mesh(organic(new T.SphereGeometry(1, 96, 64), (v) => {
      const k = 1 - 0.05 * Math.pow(0.5 + 0.5 * Math.sin(v.y * 34 + v.z * 6), 3); v.set(v.x * 0.62 * k, v.y * 0.32 * k, v.z * 0.42 * k);
    }), tissue(0xd39a90, { rough: 0.6, sheen: 0.5 }));
    cb.position.set(0, -0.52, -0.72); cb.rotation.x = -0.25; root.add(cb);
    part(cb, '小腦', '只佔腦重約 10%，卻有全腦超過一半的神經元。負責平衡、姿勢、動作協調與「動作記憶」，例如騎腳踏車、打字。');
    const stem = new T.Mesh(varTube(curve([[0, -0.15, -0.15], [0, -0.6, -0.3], [0, -1.15, -0.42]]), (u) => 0.24 - 0.1 * u, 30, 16), tissue(0xe2bba6, { rough: 0.5 }));
    root.add(stem);
    part(stem, '腦幹', '連接大腦與脊髓，包括中腦、橋腦和延腦。掌管呼吸、心跳、血壓、吞嚥、睡眠與清醒等維生功能，大多不需要意識就自動運作。');
    const cordC = curve([[0, -1.15, -0.42], [0, -1.8, -0.5], [0, -2.6, -0.55]]);
    const cord = new T.Group(); root.add(cord);
    const nmat = tissue(C.nerve, { rough: 0.5 });
    cord.add(new T.Mesh(varTube(cordC, 0.09, 40, 12), tissue(0xeadcc0)));
    for (const y of [-1.45, -1.8, -2.15, -2.5]) for (const s of [-1, 1]) cord.add(tubeMesh([[0, y, -0.5], [s * 0.35, y - 0.1, -0.45], [s * 0.7, y - 0.3, -0.3]], 0.025, nmat, 16, 6));
    part(cord, '脊髓與脊神經', '脊髓是腦與身體之間的高速公路，也能自己處理反射（例如碰到燙的東西立刻縮手）。31 對脊神經從椎骨間穿出，連到皮膚與肌肉。', { at: [0, -2.0, -0.5] });
    const eye = new T.Group(); root.add(eye);
    for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(0.11, 20, 16), tissue(C.sclera, { coat: 0.9, rough: 0.2 })); e.position.set(s * 0.32, -0.25, 1.22); eye.add(e); }
    part(eye, '眼睛', '視覺訊號的起點。視神經在腦的下方交叉（視交叉），再經視丘傳到枕葉。', { go: 'eye' });

    // ---- 訊號 ----
    const surf = (dir) => V(dir.x * RX * 1.02 + Math.sign(dir.x || 1) * OFF, dir.y * RY * 1.02, dir.z * RZ * 1.02);
    const chatterN = 46, chatter = [];
    const cm = new T.InstancedMesh(new T.SphereGeometry(0.03, 8, 6), glow(0xfff0a0, 2), chatterN); cm.frustumCulled = false; root.add(cm);
    const rdir = () => { const d = V(R() - .5, R() * 0.9 - 0.2, R() - .5).normalize(); if (Math.abs(d.x) < 0.3) d.x = 0.3 * Math.sign(d.x || 1); return d.normalize(); };
    for (let i = 0; i < chatterN; i++) chatter.push({ a: rdir(), b: V(), off: R(), sp: 0.4 + R() * 0.5, last: 1 });
    const dmy = new T.Object3D(), tmp = V();
    const pathC = curve([[0.32, -0.25, 1.2], [0.18, -0.34, 0.7], [0.28, -0.2, 0.05], [0.42, 0.05, -0.98], [0.68, 0.5, -0.4], [0.62, 0.55, 0.45], [0.62, 0.7, 0.0], [0.3, 0.15, -0.1], [0.05, -0.6, -0.32], [0, -1.75, -0.5], [0.35, -1.9, -0.45], [0.7, -2.1, -0.3], [1.3, -2.4, 0.0]]);
    const trail = Array.from({ length: 10 }, (_, i) => { const m = new T.Mesh(new T.SphereGeometry(0.07 - i * 0.005, 12, 10), glow(0xffe36a, 2.2 - i * 0.15, 1 - i * 0.08)); m.renderOrder = 10; root.add(m); return m; });
    const pathLine = new T.Mesh(varTube(pathC, 0.012, 200, 6), glow(0xffe36a, 0.9, 0.5)); pathLine.renderOrder = 9; root.add(pathLine);
    const arm = tubeMesh([[1.3, -2.4, 0.0], [1.9, -2.8, 0.3]], 0.12, tissue(C.muscle), 8, 12); root.add(arm);

    const steps = [
      { title: '大腦概觀', text: '成人大腦約 1.3～1.4 公斤，只佔體重 2%，卻消耗全身約 20% 的能量。表面的皺褶（腦回與腦溝）讓大腦皮質攤開約有一張報紙那麼大。大腦約有 860 億個神經元，每一個可以和上千個其他神經元連結。閃爍的光點代表不停發生的神經活動。',
        cam: { pos: [4.4, 1.1, 3.6], target: [0, -0.15, 0] } },
      { title: '額葉：計畫與行動', text: '額葉負責計畫、決策、專注、控制衝動與人格。最後緣的「初級運動皮質」直接指揮隨意肌；左側額葉的「布洛卡區」負責說話。前額葉要到 25 歲左右才完全成熟，這也是青少年比較衝動的原因之一。',
        focus: ['額葉'], cam: { pos: [3.6, 1.5, 4.8], target: [0.2, 0.1, 0.3] } },
      { title: '頂葉與顳葉', text: '頂葉前緣的「體感覺皮質」處理觸覺、溫度、痛覺與身體姿勢，也負責空間感和計算。顳葉處理聽覺與語言理解（韋尼克區），內側的海馬迴是把短期記憶轉成長期記憶的關鍵——阿茲海默症最早受損的區域之一。',
        focus: ['頂葉', '顳葉'], cam: { pos: [6.0, 1.4, 0.6], target: [0.2, 0, 0] } },
      { title: '枕葉：看見世界', text: '枕葉是視覺中樞。眼睛的訊號經視神經、視交叉、視丘，一路傳到後腦勺，在這裡分析邊緣、顏色、動作和深度。左右視野是交叉處理的：你右邊看到的東西，由左腦枕葉負責。',
        focus: ['枕葉', '眼睛'], cam: { pos: [3.6, 1.1, -5.0], target: [0, 0, -0.5] } },
      { title: '小腦與腦幹', text: '小腦只佔腦重 10%，卻有超過一半的神經元，負責平衡、協調與動作學習。腦幹連接大腦與脊髓，掌管呼吸、心跳、血壓、吞嚥等生命中樞；腦幹嚴重受損會直接危及生命。',
        focus: ['小腦', '腦幹'], cam: { pos: [4.2, -1.3, -3.6], target: [0, -0.8, -0.5] } },
      { title: '從看見到動手', text: '球飛過來時：眼睛 → 視神經 → 枕葉辨識 → 頂葉判斷位置與速度 → 額葉決定接球 → 運動皮質發令 → 訊號沿腦幹、脊髓下傳 → 脊神經 → 手臂肌肉收縮。整個過程只需約 0.2 秒。有髓鞘的神經纖維傳導速度可達每秒 120 公尺。',
        focus: ['脊髓與脊神經'], cam: { pos: [6.2, 0.0, 3.0], target: [0.3, -0.75, 0] } },
    ];

    let lastStep = -1;
    return {
      root, steps,
      onStep(i) { const see = i === 5; trail.forEach((m) => { m.visible = see; }); pathLine.visible = see; arm.visible = see;
        brainMats.forEach((m) => { m.opacity = see ? 0.4 : 1; m.depthWrite = !see; }); cb.material.transparent = see; cb.material.opacity = see ? 0.5 : 1; },
      update(dt, s) {
        if (lastStep !== s.step) { lastStep = s.step; this.onStep(s.step); }
        chatter.forEach((c, i) => {
          const pr = (s.t * c.sp + c.off) % 1;
          if (pr < c.last) { c.a = rdir(); c.b.copy(c.a).add(V(R() - .5, R() - .5, R() - .5).multiplyScalar(0.7)).normalize(); if (Math.sign(c.b.x) !== Math.sign(c.a.x)) c.b.x *= -1; }
          c.last = pr; tmp.lerpVectors(c.a, c.b, pr).normalize(); dmy.position.copy(surf(tmp)); dmy.scale.setScalar(Math.sin(Math.PI * pr) * 1.3); dmy.updateMatrix(); cm.setMatrixAt(i, dmy.matrix);
        });
        cm.instanceMatrix.needsUpdate = true;
        if (s.step === 5) { const u = (s.stepT * 0.22) % 1.15; trail.forEach((m, i) => { const k = u - i * 0.008; m.visible = k > 0 && k < 1; if (m.visible) pathC.getPointAt(k, m.position); }); }
      },
    };
  },
};
