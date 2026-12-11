// 肌肉收縮：肌節與橫橋循環
import { THREE, C, V, curve, tissue, glow, varTube, batch, addRod, rng, smooth, clamp, lerp } from '../util.js';

const LMAX = 5.2, LMIN = 4.2, ACT = 2.0, MYO = 1.6;

export default {
  build({ part }) {
    const T = THREE, root = new T.Group(), R = rng(13);
    const deg = Math.PI / 180;
    const myoPos = [[0, 0], ...[0, 1, 2, 3, 4, 5].map((k) => [Math.cos(k * 60 * deg), Math.sin(k * 60 * deg)])];
    const actPos = [...[0, 1, 2, 3, 4, 5].map((k) => [0.577 * Math.cos((30 + k * 60) * deg), 0.577 * Math.sin((30 + k * 60) * deg)]), ...[0, 1, 2, 3, 4, 5].map((k) => [1.155 * Math.cos((30 + k * 60) * deg), 1.155 * Math.sin((30 + k * 60) * deg)])];

    // ---- Z 線與細絲（左右兩組，跟著 Z 線移動）----
    const sides = [-1, 1].map((sd) => {
      const g = new T.Group(); root.add(g);
      const z = new T.Mesh(new T.CylinderGeometry(1.85, 1.85, 0.07, 6).rotateZ(Math.PI / 2), tissue(0xdedfe8, { opacity: 0.75, side: T.DoubleSide })); g.add(z);
      const beadN = actPos.length * 2 * 19;
      const beads = new T.InstancedMesh(new T.SphereGeometry(0.06, 8, 6), tissue(0x6fa8dc, { rough: 0.45 }), beadN);
      const tro = new T.InstancedMesh(new T.SphereGeometry(0.065, 8, 6), tissue(0xffffff), actPos.length * 5);
      const M = new T.Matrix4(); let n = 0, m = 0;
      actPos.forEach(([y, zz], fi) => {
        for (let s = 0; s < 2; s++) for (let i = 0; i < 19; i++) { const x = -sd * (0.05 + i * 0.105), a = x * 2.4 * sd + s * Math.PI + fi; M.makeTranslation(x, y + Math.cos(a) * 0.045, zz + Math.sin(a) * 0.045); beads.setMatrixAt(n++, M); }
        for (let i = 0; i < 5; i++) { const x = -sd * (0.3 + i * 0.38); M.makeTranslation(x, y + 0.075, zz); tro.setMatrixAt(m, M); tro.setColorAt(m++, new T.Color(0x3a3a55)); }
      });
      g.add(beads, tro);
      return { g, z, beads, tro, sd };
    });
    const actinG = new T.Group(); root.add(actinG); sides.forEach((s) => actinG.add(s.g));
    part(actinG, '肌動蛋白（細絲）', '細絲由兩串肌動蛋白像珍珠項鍊一樣扭在一起，一端固定在 Z 線上。上面纏著原肌球蛋白，每隔一段有一個旋轉素（深色小球）。', { at: [-1.6, 1.25, 0.2] });
    // Z 線、旋轉素：先暫時集合起來註冊（各自取得材質），再放回跟著 Z 線移動的群組
    const claim = (key, name, desc, at) => { const g = new T.Group(); root.add(g); sides.forEach((s) => g.add(s[key])); part(g, name, desc, { at }); sides.forEach((s) => s.g.add(s[key])); };
    claim('z', 'Z 線', '肌節的邊界，固定細絲的蛋白質圓盤。兩條 Z 線之間就是一個肌節，收縮時 Z 線彼此靠近。', [0, 1.9, 0]);
    claim('tro', '旋轉素', '細絲上的「鎖」。鈣離子結合旋轉素後，帶動原肌球蛋白移開，露出肌動蛋白上的結合位（小球亮綠代表已結合 Ca²⁺）。', [1.6, 0.7, 0.4]);

    // ---- 粗絲（肌凝蛋白）----
    const thick = new T.Group(); root.add(thick);
    const tm = tissue(0x9a7ad0, { rough: 0.45 });
    myoPos.forEach(([y, z]) => { const r = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, MYO * 2, 10).rotateZ(Math.PI / 2), tm); r.position.set(0, y, z); thick.add(r); });
    const mline = new T.Mesh(new T.CylinderGeometry(1.4, 1.4, 0.03, 6).rotateZ(Math.PI / 2), tissue(0xb8a0e0, { opacity: 0.35 })); thick.add(mline);
    part(thick, '肌凝蛋白（粗絲）', '粗絲由約 300 個肌凝蛋白分子組成，尾巴束在一起，頭部朝兩側伸出，左右方向相反，中間（M 線附近）沒有頭。', { at: [0, -0.3, 1.0] });
    const heads = []; const headN = myoPos.length * 14;
    for (let mi = 0; mi < myoPos.length; mi++) for (let i = 0; i < 14; i++) {
      const sd = i < 7 ? -1 : 1, x = sd * (0.35 + (i % 7) * 0.2), ang = (30 + ((i + mi) % 6) * 60) * deg;
      heads.push({ c: V(0, myoPos[mi][0], myoPos[mi][1]), x, sd, dir: V(0, Math.cos(ang), Math.sin(ang)), ph: R() });
    }
    const hb = batch(new T.SphereGeometry(0.1, 12, 8), tissue(0xc79ae8, { rough: 0.4 }), headN); hb.geometry.scale(1.6, 1, 1);
    const nb = batch(new T.CylinderGeometry(0.035, 0.035, 1, 6), tissue(0x9a7ad0), headN);
    const hg = new T.Group(); hg.add(hb, nb); root.add(hg);
    part(hg, '肌凝蛋白頭', '每個頭部都是分子馬達：抓住細絲、擺動、放開、重新上膛。它本身就是分解 ATP 的酵素。', { at: [0.95, 0.5, 0.3] });

    // ---- 肌質網與鈣離子 ----
    const sr = new T.Group(); root.add(sr);
    const srm = tissue(0x8fcfa0, { opacity: 0.35, side: T.DoubleSide });
    for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) { const t = new T.Mesh(new T.TorusGeometry(2.15, 0.09, 8, 48).rotateY(Math.PI / 2), srm); t.position.x = x; sr.add(t); }
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; sr.add(new T.Mesh(varTube(curve([[-2.8, Math.cos(a) * 2.15, Math.sin(a) * 2.15], [2.8, Math.cos(a) * 2.15, Math.sin(a) * 2.15]]), 0.07, 4, 6), srm)); }
    part(sr, '肌質網', '包在肌原纖維外圍的網狀膜囊，平時把鈣離子儲存起來。神經訊號一到就把 Ca²⁺ 放出，訊號結束後再用幫浦（消耗 ATP）收回。', { at: [0, 2.3, 0.6] });
    const caN = 50, caM = new T.InstancedMesh(new T.SphereGeometry(0.06, 8, 6), glow(0x9cff7a, 1.8), caN); caM.frustumCulled = false; root.add(caM);
    const caD = Array.from({ length: caN }, () => { const a = R() * Math.PI * 2, ap = actPos[Math.floor(R() * actPos.length)], sd = R() > 0.5 ? 1 : -1; return { home: V((R() - .5) * 5, Math.cos(a) * 2.1, Math.sin(a) * 2.1), ap, sd, k: Math.floor(R() * 5), d: R() * 0.25 }; });

    // ---- 層級放大 ----
    const H = new T.Group(); H.position.set(-9.5, 0, 0); root.add(H);
    const mus = new T.Mesh(new T.CylinderGeometry(1.7, 1.7, 4, 48, 1, true).rotateZ(Math.PI / 2), tissue(C.muscle, { side: T.DoubleSide, opacity: 0.55 })); mus.position.x = -1.2; H.add(mus);
    const fas = new T.Group(); H.add(fas);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r = i % 2 ? 0.75 : 1.2; const c = new T.Mesh(new T.CylinderGeometry(0.36, 0.36, 4, 20).rotateZ(Math.PI / 2), tissue(0xc45a50, { rough: 0.6 })); c.position.set(-1.2 + (i % 3) * 0.1, Math.cos(a) * r, Math.sin(a) * r); fas.add(c); }
    part(mus, '肌肉', '一整條骨骼肌由結締組織包住許多「肌束」，每個肌束裡又是成百上千條肌纖維。', { at: [-2.5, 1.8, 0] });
    const cv = document.createElement('canvas'); cv.width = 4; cv.height = 128; const g2 = cv.getContext('2d');
    for (const [y0, h, c] of [[0, 128, '#e9b8b0'], [26, 76, '#a64a48'], [56, 16, '#c06560'], [0, 3, '#5a2a30'], [125, 3, '#5a2a30']]) { g2.fillStyle = c; g2.fillRect(0, y0, 4, h); }
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.wrapT = T.RepeatWrapping; tex.repeat.set(1, 6);
    const fib = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 5.5, 24).rotateZ(Math.PI / 2), tissue(0xffffff, { rough: 0.5 })); fib.material.map = tex; fib.position.set(2.6, 0, 0); H.add(fib);
    part(fib, '肌原纖維', '肌纖維（肌肉細胞）裡塞滿了直徑 1～2 微米的肌原纖維，上面明暗相間的條紋，就是一節節串起來的肌節。', { at: [2.6, 0.45, 0] });
    const lg = new T.BufferGeometry().setFromPoints([V(-4.1, 0.35, 0), V(-2.0, 1.4, 0)]);
    const line = new T.Line(lg, new T.LineDashedMaterial({ color: 0x9fdcd2, dashSize: 0.12, gapSize: 0.08, transparent: true, opacity: 0.6 })); line.computeLineDistances(); root.add(line);

    const steps = [
      { title: '從肌肉到肌節', text: '一條肌肉由許多肌束組成，肌束裡是一根根肌纖維（也就是肌肉細胞，可長達數十公分，有數百個細胞核）。肌纖維裡塞滿肌原纖維，上面明暗相間的條紋，就是一節節的「肌節」——肌肉收縮的最小單位，長約 2.5 微米。右側是把一個肌節放大後的立體結構。',
        focus: ['肌肉', '肌原纖維'], cam: { pos: [-6, 1.8, 10], target: [-5.6, 0, 0] } },
      { title: '肌節構造', text: '肌節的兩端是 Z 線。藍色的細絲（肌動蛋白）固定在 Z 線上，紫色的粗絲（肌凝蛋白）在中間，伸出許多「頭部」。在顯微鏡下，粗細絲重疊的地方看起來較暗（A 帶），只有細絲的地方較亮（I 帶），所以骨骼肌又叫「橫紋肌」。',
        focus: ['Z 線', '肌動蛋白（細絲）', '肌凝蛋白（粗絲）'], cam: { pos: [0.4, 2.6, 8.4], target: [0, 0, 0] } },
      { title: '鈣離子開關', text: '運動神經在神經肌肉接合處釋放乙醯膽鹼，電訊號沿肌纖維膜傳入 T 小管，讓肌質網（綠色網管）釋放鈣離子（亮綠點）。鈣離子結合細絲上的旋轉素，把原本擋住結合位的原肌球蛋白移開——肌凝蛋白頭這才抓得上去。',
        focus: ['肌質網', '旋轉素'], cam: { pos: [3.0, 3.2, 9.4], target: [0, 0, 0] } },
      { title: '橫橋循環', text: '近看一個肌凝蛋白頭：① 抓住肌動蛋白（形成橫橋）→ ② 擺動頭部（動力衝程），把細絲往中間拉約 10 奈米 → ③ ATP 結合讓頭鬆開 → ④ ATP 分解成 ADP，把頭重新「上膛」→ 再抓下一個位置。成千上萬個頭輪流拉，就像拔河時大家交替換手。',
        focus: ['肌凝蛋白頭'], cam: { pos: [1.1, 1.0, 2.6], target: [0.9, 0.3, 0] } },
      { title: '肌絲滑動', text: '細絲被拉向中央，兩條 Z 線彼此靠近，肌節縮短（約 2.5 → 2.0 微米），但粗、細絲本身的長度都沒變——這就是「肌絲滑動理論」。一條肌纖維上串聯著上萬個肌節，它們同時縮短，整條肌肉就收縮了。右上角是肌節長度。',
        focus: ['Z 線', '肌動蛋白（細絲）'], cam: { pos: [0, 3.4, 10], target: [0, 0, 0] } },
      { title: '放鬆', text: '神經訊號停止後，肌質網用鈣幫浦（消耗 ATP）把 Ca²⁺ 收回，原肌球蛋白重新擋住結合位，肌凝蛋白頭放開，肌肉被拉長回原狀。收縮和放鬆都需要 ATP；人死後 ATP 耗盡，頭部無法鬆開，就造成「死後僵直」。',
        focus: ['肌質網'], cam: { pos: [2.6, 2.8, 8.4], target: [0, 0, 0] } },
    ];

    const P = V(), Q = V(), tip = V(), base = V();
    let L = LMAX, act = 0; const tc = new T.Color(), cOff = new T.Color(0x3a3a55), cOn = new T.Color(0x9cff7a), dmy = new T.Object3D();
    return {
      root, steps,
      graph: { title: '肌節長度（微米）', min: 1.9, max: 2.6, ticks: [2.0, 2.5], value: () => L * 0.48, fmt: (v) => `${v.toFixed(2)} μm · ${act > 0.5 ? '收縮中' : act > 0.05 ? '鈣離子變化中' : '放鬆'}`, color: '#c79ae8' },
      update(dt, s) {
        const q = (s.t / 4) % 1;
        if (s.step <= 1) { act = 0; L += (LMAX - L) * Math.min(1, dt * 3); }
        else {
          act = q < 0.1 ? smooth(q / 0.1) : q < 0.6 ? 1 : q < 0.75 ? 1 - smooth((q - 0.6) / 0.15) : 0;
          L = q < 0.12 ? LMAX : q < 0.6 ? lerp(LMAX, LMIN, smooth((q - 0.12) / 0.45)) : q < 0.65 ? LMIN : lerp(LMIN, LMAX, smooth((q - 0.65) / 0.3));
        }
        sides.forEach((sd) => { sd.g.position.x = sd.sd * L / 2; });
        // 旋轉素顏色
        tc.copy(cOff).lerp(cOn, act); sides.forEach((sd) => { for (let i = 0; i < sd.tro.count; i++) sd.tro.setColorAt(i, tc); sd.tro.instanceColor.needsUpdate = true; });
        // 肌凝蛋白頭
        hb.begin(); nb.begin();
        const slide = (LMAX - L) / 2;
        heads.forEach((h) => {
          const c = act > 0.05 ? (s.t * 1.6 + h.ph) % 1 : 0.8;
          let th, reach;
          if (c < 0.15) { th = 90; reach = lerp(0.8, 1, c / 0.15); } else if (c < 0.45) { th = lerp(90, 45, smooth((c - 0.15) / 0.3)); reach = 1; } else if (c < 0.55) { th = 45; reach = lerp(1, 0.8, (c - 0.45) / 0.1); } else { th = lerp(45, 90, smooth((c - 0.55) / 0.45)); reach = 0.8; }
          if (act <= 0.05) { th = 90; reach = 0.8; }
          const a = th * deg, Lh = 0.42 * reach;
          base.copy(h.c).addScaledVector(h.dir, 0.09); base.x = h.x;
          tip.copy(base).addScaledVector(h.dir, Lh * Math.sin(a)); tip.x -= h.sd * Lh * Math.cos(a);
          addRod(nb, base, P.lerpVectors(base, tip, 0.6), 1);
          Q.subVectors(tip, base).normalize(); const qq = new T.Quaternion().setFromUnitVectors(V(1, 0, 0), Q);
          hb.add(P.lerpVectors(base, tip, 0.82), qq, 1);
        });
        hb.end(); nb.end();
        // 鈣離子
        caD.forEach((c, i) => {
          const tgt = V(c.sd * (L / 2 - 0.3 - c.k * 0.38), c.ap[0] + 0.1, c.ap[1]);
          dmy.position.lerpVectors(c.home, tgt, smooth(clamp(act * 1.3 - c.d))); dmy.scale.setScalar(s.step <= 1 ? 0 : 1); dmy.updateMatrix(); caM.setMatrixAt(i, dmy.matrix);
        });
        caM.instanceMatrix.needsUpdate = true;
        fib.material.map.offset.y = -s.t * 0.02;
      },
    };
  },
};
