// 消化系統
import { THREE, C, V, curve, tissue, glow, blob, organic, fbm, varTube, tubeMesh, flow, peristaltic, rng, smooth, clamp, lerp } from '../util.js';

export default {
  build({ part }) {
    const T = THREE, root = new T.Group(), R = rng(7);
    const peri = [];
    const gut = (pts, rFn, color, name, desc, o = {}) => {
      const c = curve(pts); const mat = tissue(color, { coat: 0.5, rough: 0.5, opacity: o.opacity, side: o.opacity ? T.DoubleSide : T.FrontSide });
      if (o.wave) { peristaltic(mat, o.wave); peri.push(mat.userData.peri); }
      const m = new T.Mesh(varTube(c, rFn, o.segs || 120, 18), mat); m.renderOrder = 2; root.add(m);
      if (name) part(m, name, desc, o); return { m, c, len: c.getLength() };
    };

    const eso = gut([[0.05, 3.2, -0.3], [0.08, 2.6, -0.28], [0.12, 2.1, -0.22], [0.25, 1.72, -0.1]], 0.12, 0xd99a8c, '食道',
      '長約 25 公分的肌肉管道，沒有消化功能，只負責用蠕動把食團送到胃。下端的括約肌防止胃酸逆流（胃食道逆流就是它關不緊）。', { wave: { amp: 0.05, freq: 14, speed: 6, sharp: 4 }, opacity: 0.85 });
    const sto = gut([[0.25, 1.72, -0.1], [0.75, 1.78, 0.05], [1.3, 1.45, 0.2], [1.45, 0.85, 0.3], [1.15, 0.35, 0.35], [0.55, 0.25, 0.35], [0.1, 0.45, 0.3]],
      (u) => 0.15 + 0.48 * Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 0.7 * (1 - 0.35 * u), C.stomach, '胃',
      '可撐大到 1～1.5 公升的肌肉袋。胃壁有縱、環、斜三層肌肉，不停攪拌；胃腺每天分泌約 2 公升胃液。胃壁靠一層厚厚的黏液保護自己不被胃酸消化。', { wave: { amp: 0.06, freq: 9, speed: 3, sharp: 2 }, opacity: 0.7, segs: 80 });
    const duo = gut([[0.1, 0.45, 0.3], [-0.3, 0.42, 0.2], [-0.52, 0.0, 0.1], [-0.38, -0.42, 0.05], [0.15, -0.48, 0.0], [0.45, -0.32, 0.0]], 0.13, 0xe3a48a, '十二指腸',
      '小腸的第一段，長約 25 公分，呈 C 字形。膽汁與胰液從這裡注入，把酸性的食糜中和並開始全面消化。', { wave: { amp: 0.03, freq: 18, speed: 5, sharp: 3 }, opacity: 0.85 });
    const siPts = [V(0.45, -0.32, 0.0)];
    for (let k = 0; k < 6; k++) for (let j = 0; j <= 8; j++) { const d = k % 2 ? -1 : 1; siPts.push(V(d * (1 - 2 * j / 8) * 0.95, -0.72 - k * 0.36 + 0.07 * Math.sin(j * 1.3), 0.25 + 0.2 * Math.sin(j * 0.9 + k))); }
    siPts.push(V(-1.25, -2.85, 0.2), V(-1.45, -2.7, 0.2));
    const si = gut(siPts, 0.1, C.gut, '小腸', '長約 6 公尺（空腸＋迴腸），是消化和吸收的主要場所。內壁的皺褶、絨毛和微絨毛，讓吸收面積放大約 600 倍。', { wave: { amp: 0.025, freq: 160, speed: 6, sharp: 3 }, segs: 600, at: [0.3, -1.4, 0.45] });
    const col = gut([[-1.45, -2.7, 0.2], [-1.6, -2.2, 0.15], [-1.62, -1.0, 0.15], [-1.6, -0.3, 0.25], [-1.25, 0.0, 0.5], [0, -0.18, 0.7], [1.3, 0.0, 0.5], [1.75, -0.35, 0.2], [1.78, -1.5, 0.1], [1.62, -2.5, 0.1], [1.0, -3.0, 0.15], [0.35, -2.95, 0.0]],
      (u) => 0.22 * (1 + 0.14 * Math.sin(u * 150)), C.colon, '大腸', '長約 1.5 公尺，包括盲腸（闌尾掛在這裡）、升結腸、橫結腸、降結腸與乙狀結腸。外觀一節一節的「結腸袋」很好辨認。', { wave: { amp: 0.03, freq: 12, speed: 1.2, sharp: 3 }, segs: 300, opacity: 0.85, at: [1.75, -1.2, 0.25] });
    const rec = gut([[0.35, -2.95, 0.0], [0.1, -3.3, -0.12], [0.05, -3.9, -0.15]], (u) => 0.2 - 0.08 * u, 0xb88068, '直腸', '大腸的最後一段，平時是空的。糞便進入時，牆壁被撐開，產生便意；肛門內、外括約肌控制排出。', { segs: 30 });
    const appendix = tubeMesh([[-1.55, -2.65, 0.15], [-1.45, -3.05, 0.25], [-1.25, -3.2, 0.3]], 0.04, tissue(C.colon), 20, 8); root.add(appendix);

    // ---- 肝、膽、胰 ----
    const liverGeo = organic(new T.SphereGeometry(1, 64, 48), (v) => {
      const f = 1 - 0.6 * clamp((v.x + 0.15) / 1.15); v.y *= f; v.z *= 0.6 + 0.4 * f;
      if (v.y < -0.2 * f) v.y = -0.2 * f + (v.y + 0.2 * f) * 0.4;
      const n = fbm(v.x * 2, v.y * 2, v.z * 2, 3) - 0.5; v.multiplyScalar(1 + n * 0.08); v.set(v.x * 1.2, v.y * 0.75, v.z * 0.8);
    });
    const liver = new T.Mesh(liverGeo, tissue(C.liver, { coat: 0.6, rough: 0.4, opacity: 0.88 })); liver.position.set(-0.5, 1.85, 0.4); liver.rotation.z = -0.12; liver.renderOrder = 4; root.add(liver);
    part(liver, '肝臟', '人體最大的內臟，約 1.5 公斤，有 500 多種功能：製造膽汁、儲存肝醣、合成蛋白質、分解酒精與藥物。小腸吸收的養分會先經肝門靜脈送到這裡處理。');
    const gb = new T.Mesh(blob(0.13, 0.26, 0.13, 0.02, 1, 3), tissue(C.gall, { coat: 0.8, rough: 0.3 })); gb.position.set(-0.42, 1.12, 0.85); gb.rotation.z = 0.5; root.add(gb);
    part(gb, '膽囊', '貼在肝臟下方的小囊，把肝臟製造的膽汁濃縮 5～10 倍後儲存。吃到油膩食物時收縮，把膽汁擠進十二指腸。');
    const bileC = curve([[-0.45, 0.9, 0.82], [-0.42, 0.6, 0.55], [-0.45, 0.3, 0.25], [-0.5, 0.05, 0.12]]);
    root.add(new T.Mesh(varTube(bileC, 0.03, 30, 8), tissue(0x6f9a3e)));
    const bile = flow(bileC, { count: 10, size: 0.035, mat: glow(0x9fe05a, 1.4), seed: 5 }); root.add(bile);
    const panC = curve([[1.55, 0.72, -0.15], [1.0, 0.48, -0.25], [0.4, 0.22, -0.2], [-0.2, 0.0, -0.05], [-0.45, 0.02, 0.08]]);
    const pan = new T.Mesh(varTube(panC, (u, a) => (0.1 + 0.11 * u) * (1 + 0.12 * Math.sin(u * 40 + a * 3)), 60, 14), tissue(C.pancreas, { rough: 0.7, sheen: 0.6 })); root.add(pan);
    part(pan, '胰臟', '藏在胃後方，長約 15 公分。外分泌部每天分泌約 1.5 公升胰液，含碳酸氫鈉和分解澱粉、蛋白質、脂肪的酵素；內分泌部（胰島）則分泌胰島素調節血糖。');
    const panJ = flow(panC, { count: 14, size: 0.03, mat: glow(0xfff0b0, 1.3), seed: 9 }); root.add(panJ);

    // ---- 食團 ----
    const segs = [{ s: eso, v: 0.55, c: 0xa8743c, r: 0.11 }, { s: sto, v: 0.1, c: 0xd2aa5c, r: 0.12 }, { s: duo, v: 0.35, c: 0xe0c060, r: 0.08 }, { s: si, v: 0.55, c: 0xe2c86a, r: 0.065 }, { s: col, v: 0.3, c: 0x8a5a32, r: 0.12 }, { s: rec, v: 0.15, c: 0x6e4526, r: 0.13 }];
    const total = segs.reduce((a, g) => a + g.s.len / g.v, 0);
    const boli = Array.from({ length: 11 }, (_, i) => {
      const m = new T.Mesh(new T.SphereGeometry(1, 16, 12), tissue(0xffffff, { rough: 0.7 })); root.add(m);
      let tt = (i / 11) * total, k = 0; while (tt > segs[k].s.len / segs[k].v) { tt -= segs[k].s.len / segs[k].v; k++; }
      return { m, k, u: (tt * segs[k].v) / segs[k].s.len };
    });
    const tc = new T.Color();

    // ---- 絨毛放大 ----
    const ins = new T.Group(); ins.position.set(5.4, -0.9, 0); root.add(ins);
    const wall = new T.Mesh(new T.BoxGeometry(3.6, 0.35, 2.4), tissue(0xd98f86, { rough: 0.7 })); wall.position.y = -1.2; ins.add(wall);
    const villi = new T.Group(); ins.add(villi); const vl = [];
    const vmat = tissue(0xf2a99c, { opacity: 0.5, side: T.DoubleSide, sheen: 0.8 });
    const capMat = tissue(0xc8383c), vMat2 = tissue(0x4a62b8), lacMat = tissue(0xfff6dc, { emissive: 0x222018 });
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
      const g = new T.Group(); g.position.set(-1.4 + i * 0.7 + (j % 2) * 0.2, -1.05, -0.75 + j * 0.75); villi.add(g);
      const m = new T.Mesh(new T.CapsuleGeometry(0.2, 1.1, 6, 16), vmat); m.position.y = 0.7; m.renderOrder = 3; g.add(m);
      g.add(tubeMesh([[-0.08, 0.05, 0], [-0.08, 1.2, 0], [0, 1.4, 0], [0.08, 1.2, 0], [0.08, 0.05, 0]], 0.022, capMat, 20, 6));
      g.add(tubeMesh([[0, 0.05, 0.05], [0, 1.15, 0.05]], 0.03, lacMat, 6, 6));
      vl.push({ g, ph: R() * 6 });
    }
    part(villi, '絨毛', '小腸內壁上約 1 毫米高的指狀突起，每平方毫米約 20～40 根。裡面有微血管（紅）吸收葡萄糖與胺基酸，中央的乳糜管（白）吸收脂肪。', { at: [0, 0.6, 1.1] });
    const nutN = 36, nut = [];
    const nutCol = [0xffb347, 0x7ddc6a, 0xfff2c0];
    const nutMesh = new T.InstancedMesh(new T.SphereGeometry(0.06, 10, 8), glow(0xffffff, 1.2), nutN); nutMesh.frustumCulled = false; ins.add(nutMesh);
    for (let i = 0; i < nutN; i++) { nut.push({ type: i % 3, off: R(), last: 1, a: V(), b: V(), c: V() }); nutMesh.setColorAt(i, new T.Color(nutCol[i % 3])); }
    const dmy = new T.Object3D();
    // 放大鏡
    const lg = new T.BufferGeometry().setFromPoints([V(0.9, -1.6, 0.45), V(3.4, -0.9, 0)]);
    const line = new T.Line(lg, new T.LineDashedMaterial({ color: 0x9fdcd2, dashSize: 0.15, gapSize: 0.1, transparent: true, opacity: 0.7 })); line.computeLineDistances(); root.add(line);
    const ring = new T.Mesh(new T.TorusGeometry(2.25, 0.02, 8, 80), glow(0x9fdcd2, 1, 0.6)); ring.position.set(5.4, -0.6, 0); root.add(ring);

    const steps = [
      { title: '消化道概觀', text: '消化道從口腔到肛門全長約 9 公尺：口腔 → 食道 → 胃 → 小腸（十二指腸、空腸、迴腸）→ 大腸 → 直腸。肝臟、膽囊、胰臟不讓食物通過，但分泌消化液。圓球是一口口的食物，從吃下到排出通常需要 24～72 小時；動畫裡的時間大幅加快了。',
        cam: { pos: [2.5, 0, 15.5], target: [2.5, -0.4, 0] } },
      { title: '食道蠕動', text: '吞嚥後，食道肌肉一圈接一圈依序收縮，像擠牙膏一樣把食團往下推，大約 8 秒就到胃。因為靠的是肌肉而不是重力，就算倒立也能把食物吞下去。',
        focus: ['食道'], cam: { pos: [2.2, 2.8, 5.5], target: [0.2, 2.2, 0] } },
      { title: '胃：攪拌與分解', text: '胃壁三層肌肉反覆收縮，把食物與胃酸（pH 1.5～3.5，酸到可以溶解金屬）和胃蛋白酶混成糊狀的「食糜」，開始分解蛋白質，同時殺死大部分細菌。2～4 小時後，幽門括約肌每次只放出一小口食糜到十二指腸。',
        focus: ['胃'], cam: { pos: [2.8, 1.7, 5.8], target: [0.8, 1.0, 0.2] } },
      { title: '肝、膽、胰', text: '肝臟製造膽汁（綠點），存在膽囊裡濃縮；膽汁像洗碗精，把大油滴乳化成小油滴，讓酵素更好作用。胰臟分泌胰液（淡黃點）：碳酸氫鈉中和胃酸，澱粉酶、蛋白酶、脂肪酶負責全面分解。兩者在十二指腸的同一個開口注入。',
        focus: ['肝臟', '膽囊', '胰臟', '十二指腸'], cam: { pos: [-2.6, 1.3, 6.2], target: [-0.1, 0.8, 0.2] } },
      { title: '小腸：吸收養分', text: '小腸長約 6 公尺，環狀皺褶、絨毛、微絨毛讓吸收面積放大到約 30 平方公尺。右側放大圖裡，葡萄糖（橘）與胺基酸（綠）進入絨毛的微血管，經肝門靜脈送往肝臟；脂肪（淡黃）進入中央的乳糜管，走淋巴系統。約 90% 的營養與水分在這裡被吸收。',
        focus: ['小腸', '絨毛'], cam: { pos: [4.6, 0.6, 7.5], target: [3.6, -0.9, 0] } },
      { title: '大腸：回收水分', text: '大腸長約 1.5 公尺，主要回收水分與電解質，把液態的食糜變成成形的糞便（食團顏色變深）。這裡住著約 38 兆個細菌，幫忙發酵纖維、製造維生素 K 和部分維生素 B 群。糞便累積在直腸，撐開腸壁後才產生便意。',
        focus: ['大腸', '直腸'], cam: { pos: [0.2, -1.3, 9.5], target: [0.1, -1.5, 0] } },
    ];

    return {
      root, steps,
      update(dt, s) {
        peri.forEach((u) => { u.uT.value = s.t; });
        bile.update(s.t * 0.25); panJ.update(s.t * 0.2);
        for (const b of boli) {
          let g = segs[b.k]; b.u += (g.v * dt) / g.s.len;
          if (b.u >= 1) { b.u -= 1; b.k = (b.k + 1) % segs.length; g = segs[b.k]; }
          g.s.c.getPointAt(Math.min(b.u, 1), b.m.position);
          if (b.k === 1) b.m.position.add(V(Math.sin(s.t * 3 + b.u * 20) * 0.12, Math.cos(s.t * 2.3 + b.u * 15) * 0.1, 0));
          const nx = segs[(b.k + 1) % segs.length], f = smooth((b.u - 0.8) / 0.2);
          b.m.scale.setScalar(lerp(g.r, nx.r, f)); b.m.material.color.copy(tc.set(g.c)).lerp(tc.set(nx.c), f);
        }
        vl.forEach((v) => { v.g.rotation.z = 0.08 * Math.sin(s.t * 1.5 + v.ph); v.g.rotation.x = 0.05 * Math.sin(s.t * 1.1 + v.ph * 2); });
        nut.forEach((n, i) => {
          const pr = (s.t * 0.22 + n.off) % 1;
          if (pr < n.last) {
            const v = vl[Math.floor(R() * vl.length)].g; const side = V(R() - .5, 0, R() - .5).normalize().multiplyScalar(n.type === 2 ? 0 : 0.22);
            n.a.set(v.position.x + (R() - .5) * 1.2, 1.6 + R() * 0.5, v.position.z + (R() - .5) * 0.8);
            n.b.set(v.position.x + side.x, v.position.y + 1.3, v.position.z + side.z); n.c.set(v.position.x, v.position.y + 0.05, v.position.z + (n.type === 2 ? 0.05 : 0));
          }
          n.last = pr;
          if (pr < 0.55) dmy.position.lerpVectors(n.a, n.b, smooth(pr / 0.55)); else dmy.position.lerpVectors(n.b, n.c, smooth((pr - 0.55) / 0.45));
          dmy.scale.setScalar((n.type === 2 ? 1.4 : 1) * (pr > 0.9 ? (1 - pr) * 10 : 1)); dmy.updateMatrix(); nutMesh.setMatrixAt(i, dmy.matrix);
        });
        nutMesh.instanceMatrix.needsUpdate = true;
      },
    };
  },
};
