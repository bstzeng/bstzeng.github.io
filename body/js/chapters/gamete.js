// 細胞分裂與精卵生成：有絲分裂、減數分裂、曲細精管、精子構造、卵泡發育、受精
import { THREE, V, curve, tissue, glow, rimShell, blob, varTube, tubeMesh, batch, addRod, rng, smooth, clamp, lerp, pulse } from '../util.js';

const RED = 0xe0505a, BLUE = 0x4a7ae0, LEN = [0.8, 0.5];

// 一組染色體（2 對同源染色體 × 2 條姊妹染色分體 = 8 條）
function chromoSet(T, parent, keysFn) {
  const list = [];
  for (let p = 0; p < 2; p++) for (let h = 0; h < 2; h++) for (let s = 0; s < 2; s++) {
    const g = new T.Group(); parent.add(g); const L = LEN[p];
    const segs = [0, 1].map((k) => { const m = new T.Mesh(new T.CapsuleGeometry(0.075, L / 2 - 0.08, 6, 12), tissue(h ? BLUE : RED, { rough: 0.45, coat: 0.5 })); m.position.y = k ? -L / 4 : L / 4; g.add(m); return m; });
    list.push({ p, h, s, g, segs, keys: keysFn(p, h, s) });
  }
  return list;
}
function keyAt(keys, u) {
  let i = 0; while (i < keys.length - 1 && u > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; const k = b[0] > a[0] ? smooth((u - a[0]) / (b[0] - a[0])) : 0;
  return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k)];
}

export default {
  build({ part }) {
    const T = THREE, root = new T.Group(), R = rng(61);
    const cellMat = (c, o = 0.22) => { const m = rimShell(c, 1.8, 0.9, 0.05); m.userData.base = [0.9, 0.05]; return m; };
    const sph = (r, mat) => { const m = new T.Mesh(new T.SphereGeometry(r, 36, 24), mat); m.renderOrder = 3; return m; };
    const spindle = (n) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 6), 3)); const l = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x9fe8d8, transparent: true, opacity: 0.55 })); l.frustumCulled = false; return l; };
    const rnd = () => [R() - .5, R() - .5];

    // ================= 有絲分裂 =================
    const MI = new T.Group(); MI.position.set(-7.5, 0, 0); root.add(MI);
    const mitK = (p, h, s) => { const [a, b] = rnd(), row = 0.75 - (p * 2 + h) * 0.5, sx = s ? 0.09 : -0.09, tilt = (R() - .5) * 2;
      return [[0, a * 1.1, b * 1.1, tilt, 0.5], [0.12, a * 1.1, b * 1.1, tilt, 0.5], [0.3, sx, row, 0, 1], [0.45, sx, row, 0, 1], [0.66, s ? 1.6 : -1.6, row, 0, 1], [1, s ? 1.6 : -1.6, row, 0, 1]]; };
    const mit = chromoSet(T, MI, mitK);
    const mPar = sph(1.6, cellMat(0xbfe0f0)); MI.add(mPar);
    const mNuc = sph(1.05, cellMat(0x9a7ad0, 0.25)); MI.add(mNuc);
    const mD = [-1, 1].map((s) => { const c = sph(1.2, cellMat(0xbfe0f0)); MI.add(c); const n = sph(0.75, cellMat(0x9a7ad0, 0.25)); MI.add(n); return { s, c, n }; });
    const mSp = spindle(8); MI.add(mSp);
    part(MI, '有絲分裂', '一個細胞先把 DNA 複製一份，再平均分給兩個子細胞。兩個子細胞的染色體和母細胞完全相同（46 條）。皮膚、腸道、骨髓裡的血球前驅細胞每天都在這樣分裂。', { at: [0, 1.9, 0] });

    // ================= 減數分裂 =================
    const ME = new T.Group(); root.add(ME);
    const toA = (p, h) => (p === 0 ? h === 0 : h === 1); // 第一次分裂後去左邊（A）的同源染色體
    const meiK = (p, h, s) => { const [a, b] = rnd(), tilt = (R() - .5) * 2, A = toA(p, h), cx = A ? -1.8 : 1.8, hx = A ? -0.2 : 0.2, sx = s ? 0.08 : -0.08, row = 0.45 - p * 0.9;
      const fy = s ? -1.45 : 1.45, fx = cx + (p ? 0.22 : -0.22);
      return [[0, a * 1.1, b * 1.1, tilt, 0.5], [0.1, a * 1.1, b * 1.1, tilt, 0.5], [0.22, hx + sx, row, 0, 1], [0.34, hx + sx, row, 0, 1], [0.48, cx + sx, row, 0, 1], [0.6, cx + sx, row, 0, 1], [0.78, fx, fy, 0, 1], [1, fx, fy, 0, 1]]; };
    const mei = chromoSet(T, ME, meiK);
    // 互換：靠內側的兩條姊妹染色分體交換下半段
    const inner = (c) => (toA(c.p, c.h) ? c.s === 1 : c.s === 0);
    const xover = [0, 1].map((p) => mei.filter((c) => c.p === p && inner(c)));
    const xGlow = [0, 1].map(() => { const m = new T.Mesh(new T.SphereGeometry(0.16, 12, 10), glow(0xffe080, 1.6, 0.8)); ME.add(m); return m; });
    const ePar = sph(1.6, cellMat(0xf0d8c8)); ME.add(ePar);
    const eNuc = sph(1.05, cellMat(0x9a7ad0, 0.25)); ME.add(eNuc);
    const eD = [-1, 1].map((s) => { const c = sph(1.15, cellMat(0xf0d8c8)); ME.add(c); return { s, c }; });
    const eG = [[-1, 1], [-1, -1], [1, 1], [1, -1]].map(([sx, sy]) => { const c = sph(0.82, cellMat(0xf0d8c8, 0.26)); ME.add(c); return { sx, sy, c }; });
    const eSp = spindle(8); ME.add(eSp);
    part(ME, '減數分裂', '只發生在睪丸和卵巢、專門製造精子和卵子的分裂方式。DNA 複製一次、細胞連續分裂兩次，最後得到 4 個細胞，每個只有 23 條染色體，而且彼此的組合都不一樣。', { at: [0, 2.1, 0] });

    // ================= 曲細精管 =================
    const TB = new T.Group(); TB.position.set(9.5, 0, 0); root.add(TB);
    const bg = new T.Mesh(new T.CircleGeometry(2.45, 64), tissue(0xf6e4e4, { opacity: 0.55 })); bg.position.z = -0.35; TB.add(bg);
    const bm = new T.Mesh(new T.TorusGeometry(2.42, 0.07, 10, 96), tissue(0xc89a8a)); TB.add(bm);
    part(bm, '基底膜', '曲細精管的外壁。外圍的肌樣細胞會收縮，把精子往出口推。', { at: [0, 2.45, 0] });
    const sert = new T.Group(); TB.add(sert);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2, d = V(Math.cos(a), Math.sin(a), 0);
      sert.add(new T.Mesh(varTube(curve([d.clone().multiplyScalar(2.32), d.clone().multiplyScalar(1.5).add(V(0, 0, 0.05)), d.clone().multiplyScalar(0.72)]), (u) => 0.24 - 0.12 * u, 20, 12), tissue(0x9fd0b0, { opacity: 0.5 })));
      const n = new T.Mesh(new T.SphereGeometry(0.13, 12, 10), tissue(0x3a7a5a)); n.position.copy(d).multiplyScalar(2.0); sert.add(n);
    }
    part(sert, '賽托利氏細胞', '從基底膜一直延伸到管腔的「保母細胞」，包覆、餵養發育中的精子，並在彼此之間形成「血睪屏障」，保護正在減數分裂的細胞不被免疫系統攻擊。', { at: [Math.cos(0) * 1.5, 0.3, 0.2] });
    const germ = batch(new T.SphereGeometry(1, 16, 12), tissue(0xffffff, { rough: 0.45 }), 80); TB.add(germ);
    part(germ, '生殖細胞（由外往內成熟）', '最外圈是精原細胞，往內依序是體積最大的初級精母細胞、次級精母細胞、圓形精細胞、長形精細胞，最後成為精子釋入中央管腔。', { at: [0, 1.4, 0.2] });
    const tails = batch(new T.CylinderGeometry(1, 1, 1, 5, 1), tissue(0xe8e4f4), 80); TB.add(tails);
    const ley = new T.Group(); TB.add(ley);
    for (const a of [0.8, 2.4, 3.9, 5.5]) { for (let k = 0; k < 4; k++) { const m = new T.Mesh(blob(0.17, 0.15, 0.15, 0.1, 2, k + a), tissue(0xf0c060)); m.position.set(Math.cos(a) * 2.85 + (R() - .5) * 0.35, Math.sin(a) * 2.85 + (R() - .5) * 0.35, 0); ley.add(m); }
      const cap = new T.Mesh(new T.TorusGeometry(0.12, 0.05, 8, 16), tissue(0xc23a3f)); cap.position.set(Math.cos(a + 0.25) * 3.1, Math.sin(a + 0.25) * 3.1, 0); ley.add(cap); }
    part(ley, '萊氏細胞', '位在曲細精管之間的間質細胞，受黃體成長激素（LH）刺激分泌睪固酮。睪固酮讓精子能夠成熟，也造成男性的第二性徵。', { at: [Math.cos(0.8) * 2.9, Math.sin(0.8) * 2.9, 0.2] });
    const COLS = 8, PER = 9;
    const stageOf = (f) => f < 0.18 ? [0.17, 0xc890b8] : f < 0.45 ? [0.22, 0xb48ad0] : f < 0.55 ? [0.16, 0xa8a0d8] : f < 0.72 ? [0.12, 0x98b0e0] : [0.1, 0x7a8ae0];

    // ================= 精子構造 =================
    const SP = new T.Group(); SP.position.set(19.5, 0, 0); root.add(SP);
    const spBody = new T.Group(); SP.add(spBody);
    const head = new T.Mesh(new T.SphereGeometry(1, 32, 24).scale(0.55, 0.36, 0.17), tissue(0xe8e0f0, { coat: 0.6 })); head.position.x = 0.35; spBody.add(head);
    part(head, '頭部（細胞核）', '頭部幾乎全是細胞核，裝著 23 條高度濃縮的染色體（其中性染色體是 X 或 Y，決定寶寶的性別）。頭部長約 5 微米，整個精子約 55 微米。');
    const acr = new T.Mesh(new T.SphereGeometry(1, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(0.4, 0.38, 0.19).rotateZ(-Math.PI / 2), tissue(0xf0d060, { opacity: 0.6, side: T.DoubleSide })); acr.position.x = 0.5; spBody.add(acr);
    part(acr, '頂體', '蓋在頭部前端的帽子狀囊泡，裝滿消化酵素。碰到卵子時釋放酵素，溶出一條穿過透明帶的通道。', { at: [0.85, 0.2, 0] });
    const mid = new T.Group(); spBody.add(mid);
    mid.add(tubeMesh([[-0.15, 0, 0], [-1.4, 0, 0]], 0.07, tissue(0xd8d0e0), 10, 10));
    const hel = []; for (let i = 0; i <= 120; i++) { const t = i / 120, a = t * Math.PI * 2 * 12; hel.push(V(-0.18 - t * 1.2, Math.cos(a) * 0.1, Math.sin(a) * 0.1)); }
    mid.add(tubeMesh(hel, 0.03, tissue(0xe07050), 300, 6));
    part(mid, '中段（粒線體）', '約 50～75 個粒線體螺旋纏繞在鞭毛根部，燃燒精液裡的果糖，提供擺動尾巴的 ATP。', { at: [-0.8, 0.2, 0] });
    const tail = batch(new T.CylinderGeometry(1, 1, 1, 6, 1), tissue(0xe8e4f4), 50); SP.add(tail);
    part(tail, '尾部（鞭毛）', '由微管組成的鞭毛像鞭子一樣擺動，推動精子前進，每分鐘約可前進 1～4 毫米。', { at: [-3.4, 0.4, 0] });

    // ================= 卵泡發育 =================
    const FO = new T.Group(); root.add(FO);
    const ooM = () => tissue(0xf8f0e0, { sheen: 0.5 }), zoM = () => tissue(0xe8e0ff, { opacity: 0.35, side: T.DoubleSide });
    const ringOf = (g, n, r, size, color, sq = 1, jitter = 0) => { const b = batch(new T.SphereGeometry(1, 10, 8), tissue(color), n); b.begin();
      for (let i = 0; i < n; i++) { const d = V(R() - .5, R() - .5, R() - .5).normalize(); b.add(d.clone().multiplyScalar(r + (R() - .5) * jitter), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d), V(size, size * sq, size)); } b.end(); g.add(b); return b; };
    const stage = (x, name, desc, build) => { const g = new T.Group(); g.position.set(x, 0, 0); FO.add(g); build(g); part(g, name, desc); return g; };
    const fol = [
      stage(24.5, '原始卵泡', '卵子（初級卵母細胞）外面只包一層扁平細胞。出生時卵巢裡約有 100～200 萬個，大多數一輩子都在沉睡，並逐年凋亡。', (g) => { g.add(new T.Mesh(new T.SphereGeometry(0.28, 24, 16), ooM())); ringOf(g, 12, 0.33, 0.08, 0xe8c8a8, 0.45); }),
      stage(26.1, '初級卵泡', '卵泡被喚醒後，周圍細胞變成立方狀的顆粒細胞，卵子外圍出現一層醣蛋白「透明帶」。', (g) => { g.add(new T.Mesh(new T.SphereGeometry(0.32, 24, 16), ooM())); const z = sph(0.39, zoM()); g.add(z); ringOf(g, 18, 0.47, 0.09, 0xe8c090); }),
      stage(28.1, '次級卵泡', '顆粒細胞增生成好幾層，外面再包一層卵泡膜細胞，開始分泌雌激素。', (g) => { g.add(new T.Mesh(new T.SphereGeometry(0.34, 24, 16), ooM())); g.add(sph(0.41, zoM())); ringOf(g, 60, 0.62, 0.1, 0xe8c090, 1, 0.3); g.add(sph(0.92, tissue(0xd89a8a, { opacity: 0.25 }))); }),
      stage(31.7, '成熟卵泡', '直徑可達約 2 公分，中間充滿卵泡液（淡黃色空腔），卵子坐在一側的「卵丘」上。排卵前，卵子才完成第一次減數分裂，把一半染色體丟進一個小小的「第一極體」。', (g) => {
        g.add(sph(1.42, tissue(0xfff0c0, { opacity: 0.2 }))); ringOf(g, 170, 1.55, 0.1, 0xe8c090, 1, 0.12); g.add(sph(1.75, tissue(0xd89a8a, { opacity: 0.18 })));
        const cu = new T.Group(); cu.position.set(0.7, -0.6, 0.2); g.add(cu); cu.add(new T.Mesh(new T.SphereGeometry(0.34, 24, 16), ooM())); cu.add(sph(0.41, zoM())); ringOf(cu, 30, 0.52, 0.09, 0xe8c090, 1, 0.08);
        const pb = new T.Mesh(new T.SphereGeometry(0.08, 12, 10), tissue(0xf0e0d0)); pb.position.set(0.12, 0.33, 0.1); cu.add(pb); }),
      stage(35.4, '排出的卵子', '排出的卵子外面帶著透明帶和一圈「放射冠」細胞，第一極體夾在透明帶內。它停在第二次減數分裂的中期，要等精子進來才會完成分裂。', (g) => {
        g.add(new T.Mesh(new T.SphereGeometry(0.36, 24, 16), ooM())); g.add(sph(0.44, zoM())); ringOf(g, 34, 0.6, 0.1, 0xe8c090, 1, 0.12);
        const pb = new T.Mesh(new T.SphereGeometry(0.08, 12, 10), tissue(0xf0e0d0)); pb.position.set(0.15, 0.34, 0.1); g.add(pb); }),
      stage(37.7, '黃體', '卵泡排卵後剩下的部分變成黃體，分泌黃體素和雌激素，維持子宮內膜。若懷孕，胚胎分泌的 hCG 會讓黃體繼續工作。', (g) => { g.add(new T.Mesh(blob(0.72, 0.62, 0.62, 0.12, 2.5, 4), tissue(0xf0c040, { rough: 0.6 }))); }),
    ];

    // ================= 受精 =================
    const FZ = new T.Group(); FZ.position.set(46, 0, 0); root.add(FZ);
    const egg = sph(1.4, tissue(0xfff6e8, { opacity: 0.55, sheen: 0.6, emissive: 0x2a2418 })); FZ.add(egg);
    part(egg, '卵子', '直徑約 0.1 毫米，是人體最大的細胞，帶著精子沒有的大量細胞質、粒線體和養分，供受精卵最初幾天使用。');
    const zona = sph(1.62, rimShell(0xd8d0ff, 1.6, 0.7, 0.04)); FZ.add(zona);
    const zGlow = sph(1.64, glow(0x9fe8ff, 1.3, 0.0)); zGlow.material.depthWrite = false; FZ.add(zGlow);
    part(zona, '透明帶', '包在卵子外的一層醣蛋白殼。精子必須先與它結合、用頂體酵素溶出通道才能通過。第一個精子進入後，透明帶立刻變硬（皮質反應），阻止其他精子進入。', { at: [0, 1.65, 0.3] });
    const cor = new T.Group(); FZ.add(cor); ringOf(cor, 34, 2.05, 0.1, 0xe8c090, 1, 0.3);
    part(cor, '放射冠', '跟著卵子一起排出的顆粒細胞，精子要先鑽過這層細胞。', { at: [-1.6, -1.4, 0.4] });
    const fPN = new T.Mesh(new T.SphereGeometry(0.22, 20, 14), tissue(RED, { opacity: 0.85 })); FZ.add(fPN);
    const mPN = new T.Mesh(new T.SphereGeometry(0.22, 20, 14), tissue(BLUE, { opacity: 0.85 })); FZ.add(mPN);
    part(fPN, '雌原核', '卵子完成第二次減數分裂後，留下的 23 條染色體形成雌原核。');
    part(mPN, '雄原核', '精子頭部進入卵子後解開、膨大，形成帶 23 條染色體的雄原核。');
    const zyg = new T.Mesh(new T.SphereGeometry(0.3, 24, 16), glow(0xd8a0ff, 1.4, 0.9)); FZ.add(zyg);
    part(zyg, '受精卵（46 條）', '兩個原核靠近融合，染色體恢復成 46 條：一半來自母親、一半來自父親。受精卵約 30 小時後進行第一次有絲分裂，一邊分裂一邊往子宮移動。', { at: [0, 0.35, 0] });
    const pb2 = new T.Mesh(new T.SphereGeometry(0.1, 12, 10), tissue(0xf0e0d0)); pb2.position.set(-0.4, 1.45, 0.2); FZ.add(pb2);
    const pb1 = new T.Mesh(new T.SphereGeometry(0.1, 12, 10), tissue(0xf0e0d0)); pb1.position.set(0.3, 1.47, -0.1); FZ.add(pb1);
    const spHeadG = new T.SphereGeometry(1, 16, 12).scale(0.12, 0.075, 0.045);
    const SPM = Array.from({ length: 7 }, (_, i) => {
      const g = new T.Group(); FZ.add(g);
      const h = new T.Mesh(spHeadG, tissue(0xe8e0f0)); g.add(h);
      const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(24 * 3), 3));
      const ln = new T.Line(lg, new T.LineBasicMaterial({ color: 0xe8e4f4, transparent: true, opacity: 0.9 })); ln.frustumCulled = false; g.add(ln);
      const a = (i === 0 ? 0.55 : -0.6 + i * 0.55) + (R() - .5) * 0.2, b = (R() - .5) * 0.8;
      const dir = V(Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)).normalize();
      return { g, h, ln, dir, arr: 0.34 + i * 0.03 + R() * 0.04, ph: R() * 6 };
    });
    part(SPM[0].g, '精子', '一次射精有數千萬到數億個精子，能游到輸卵管壺腹部的只有幾十到幾百個，最後只有一個能讓卵子受精。', { at: [0, 0.12, 0] });
    const aFlash = new T.Mesh(new T.SphereGeometry(0.14, 12, 10), glow(0xffe080, 1.8, 0.85)); FZ.add(aFlash);

    const steps = [
      { title: '有絲分裂：細胞怎麼變多', text: '人體從一個受精卵開始，靠「有絲分裂」變成約 37 兆個細胞，成年後每天仍有數千億個細胞被替換。細胞先把每條染色體複製成兩條相連的「姊妹染色分體」，排到細胞中央，再由紡錘絲把姊妹拉向兩極，最後分成兩個和母細胞一模一樣的子細胞。圖中用 4 條染色體代表 46 條：紅色來自母親，藍色來自父親。',
        cam: { pos: [-7.5, 0.4, 8.5], target: [-7.5, 0, 0] }, reset: 'mit' },
      { title: '減數分裂：從 46 條變 23 條', text: '製造精子和卵子要用「減數分裂」：DNA 複製一次，細胞連續分裂兩次。第一次分裂前，來自父母的同源染色體兩兩配對，還會交換一段（亮點處，稱為「互換」）；第一次分裂把同源染色體分開，第二次分裂再把姊妹染色分體分開。最後 4 個細胞各只有 23 條染色體，組合都不同——光是父母染色體的隨機分配就有 2²³（約 840 萬）種，所以同一對父母的兄弟姊妹長得不一樣。',
        cam: { pos: [0, 0.3, 11.5], target: [0, -0.1, 0] }, reset: 'mei' },
      { title: '精子的生成：曲細精管', text: '這是睪丸裡一條曲細精管的橫切面。最外圈的精原細胞不斷有絲分裂，一部分留下補充、一部分長成初級精母細胞，經過減數分裂變成精細胞，再「變形」成精子：丟掉大部分細胞質、濃縮細胞核、長出頂體和鞭毛，最後被釋放進中央管腔。從精原細胞到精子約需 64～74 天，青春期後每天製造數千萬到上億個。',
        focus: ['生殖細胞（由外往內成熟）', '賽托利氏細胞', '萊氏細胞'], cam: { pos: [9.5, 0.3, 9], target: [9.5, 0, 0] } },
      { title: '精子的構造', text: '精子是為了「送 DNA」而極度精簡的細胞：頭部是濃縮的細胞核和頂體，中段是提供能量的粒線體，尾部是推進用的鞭毛。精子帶的粒線體在受精後會被卵子分解，所以粒線體 DNA 只從母親遺傳。',
        focus: ['頭部（細胞核）', '頂體', '中段（粒線體）', '尾部（鞭毛）'], cam: { pos: [17.4, 0.6, 8.2], target: [17.4, 0, 0] } },
      { title: '卵子的生成：卵泡發育與排卵', text: '女性在還是胎兒時，卵原細胞就完成增殖並進入第一次減數分裂，然後「暫停」，一停就是十幾到四十幾年。青春期後每個週期會喚醒一批卵泡，由左到右依序長大，通常只有一個成熟排卵。卵子的分裂很不平均：大部分細胞質留給卵子，多出的染色體丟進小小的「極體」，所以一個卵母細胞最後只產生一個卵子。',
        focus: ['原始卵泡', '初級卵泡', '次級卵泡', '成熟卵泡', '排出的卵子', '黃體'], cam: { pos: [31.1, 1.2, 13], target: [31.1, 0, 0] } },
      { title: '受精', text: '數千萬到數億個精子中，只有少數能游到輸卵管。精子鑽過放射冠，頂體放出酵素溶開透明帶；第一個與卵膜融合的精子觸發「皮質反應」，透明帶立刻變硬，擋住其他精子。卵子接著完成第二次減數分裂（排出第二極體），雌、雄原核（各 23 條）靠近融合成 46 條染色體的受精卵。寶寶的性別由精子帶 X 或 Y 決定。受精卵接著開始有絲分裂——回到第一步。',
        focus: ['精子', '透明帶', '雌原核', '雄原核', '受精卵（46 條）'], cam: { pos: [46, 0.6, 8.5], target: [46, 0, 0] }, reset: 'fert' },
    ];

    const C = { mit: 0, mei: 0, fert: 0 }; const tmp = V(), tmp2 = V(), d = new T.Object3D(), Q = new T.Quaternion(), X = V(1, 0, 0), UP = V(0, 1, 0);
    const setCell = (m, x, y, sc, op) => { m.position.set(x, y, 0); m.scale.setScalar(Math.max(0.001, sc)); const u = m.material.uniforms, b = m.material.userData.base; u.uS.value = b[0] * op; u.uB.value = b[1] * op; m.visible = op > 0.01; };
    const placeChromo = (c, u, poleFn, sp, idx) => {
      const [x, y, tilt, sc] = keyAt(c.keys, u); c.g.position.set(x, y, 0); c.g.rotation.z = tilt + (c.s ? -0.12 : 0.12) * (sc > 0.9 && !c.free ? 1 : 0); c.g.scale.setScalar(sc);
      const pole = poleFn(c, u); const a = sp.geometry.attributes.position;
      if (pole) { a.setXYZ(idx * 2, x, y, 0); a.setXYZ(idx * 2 + 1, pole.x, pole.y, 0); } else { a.setXYZ(idx * 2, 0, 0, -99); a.setXYZ(idx * 2 + 1, 0, 0, -99); }
    };
    const blue = new T.Color(BLUE), red = new T.Color(RED);
    return {
      root, steps,
      onStep(i, st) { if (st.reset) C[st.reset] = 0; },
      update(dt, s) {
        C.mit += dt; C.mei += dt; C.fert += dt;
        // ---- 有絲分裂 ----
        const um = (C.mit % 16) / 16;
        mit.forEach((c, i) => { c.free = um > 0.5; placeChromo(c, um, (c, u) => (u > 0.24 && u < 0.66 ? V(c.s ? 1.9 : -1.9, 0, 0) : null), mSp, i); });
        mSp.geometry.attributes.position.needsUpdate = true;
        const split = smooth((um - 0.5) / 0.14);
        setCell(mPar, 0, 0, 1, 1 - smooth((um - 0.56) / 0.06)); mPar.scale.set(1 + 0.25 * smooth((um - 0.45) / 0.12), 1 - 0.1 * smooth((um - 0.45) / 0.12), 1);
        setCell(mNuc, 0, 0, 1, 1 - smooth((um - 0.12) / 0.1), 0.25);
        mD.forEach((o) => { setCell(o.c, o.s * lerp(0.8, 1.6, split), 0, 1, smooth((um - 0.54) / 0.06)); setCell(o.n, o.s * 1.6, 0, 1, smooth((um - 0.72) / 0.1), 0.25); });
        // ---- 減數分裂 ----
        const ue = (C.mei % 24) / 24;
        const swapped = ue > 0.27 && ue < 0.99;
        xover.forEach((pair) => { const [a, b] = pair; a.segs[1].material.color.copy(swapped ? (b.h ? blue : red) : (a.h ? blue : red)); b.segs[1].material.color.copy(swapped ? (a.h ? blue : red) : (b.h ? blue : red)); });
        mei.forEach((c, i) => { c.free = ue > 0.68; placeChromo(c, ue, (c, u) => { const A = toA(c.p, c.h); if (u > 0.3 && u < 0.48) return V(A ? -2.6 : 2.6, 0, 0); if (u > 0.62 && u < 0.78) return V(A ? -1.8 : 1.8, c.s ? -2.2 : 2.2, 0); return null; }, eSp, i); });
        eSp.geometry.attributes.position.needsUpdate = true;
        xGlow.forEach((g, p) => { const k = pulse(ue, 0.24, 0.31); g.visible = k > 0.02; g.position.set(0, 0.45 - p * 0.9 - LEN[p] / 4 + 0.02, 0.1); g.scale.setScalar(0.5 + k); });
        const s1 = smooth((ue - 0.4) / 0.1), s2 = smooth((ue - 0.62) / 0.12);
        setCell(ePar, 0, 0, 1, 1 - smooth((ue - 0.44) / 0.05)); ePar.scale.set(1 + 0.25 * smooth((ue - 0.34) / 0.1), 1, 1);
        setCell(eNuc, 0, 0, 1, 1 - smooth((ue - 0.1) / 0.1), 0.25);
        eD.forEach((o) => setCell(o.c, o.s * lerp(0.9, 1.8, s1), 0, 1, smooth((ue - 0.42) / 0.05) * (1 - smooth((ue - 0.68) / 0.05))));
        eD.forEach((o) => { if (o.c.visible) o.c.scale.set(1, 1 + 0.3 * smooth((ue - 0.6) / 0.08), 1); });
        eG.forEach((o) => setCell(o.c, o.sx * 1.8, o.sy * lerp(0.5, 1.45, s2), 1, smooth((ue - 0.66) / 0.05), 0.26));
        // ---- 曲細精管 ----
        germ.begin(); tails.begin(); const col = new T.Color();
        for (let k = 0; k < COLS; k++) for (let j = 0; j < PER; j++) {
          const f = (j / PER + s.t * 0.018 + k * 0.037) % 1, a = ((k + 0.5) / COLS) * Math.PI * 2 + (j % 2 ? 0.13 : -0.13) * (1 - f), r = 2.15 - f * 1.5;
          const dir = V(Math.cos(a), Math.sin(a), 0); tmp.copy(dir).multiplyScalar(r); tmp.z = 0.05;
          const [sz, c] = stageOf(f); col.set(c);
          if (f < 0.72) germ.add(tmp, null, sz, col);
          else { Q.setFromUnitVectors(UP, dir); const fade = f > 0.9 ? 1 - (f - 0.9) / 0.1 : 1; germ.add(tmp, Q, V(sz * 0.7 * fade, sz * 1.5 * fade, sz * 0.5 * fade), col);
            const tl = f > 0.9 ? 0.6 : 0.3 + (f - 0.72) * 3; addRod(tails, tmp.clone(), tmp.clone().addScaledVector(dir, -tl).add(V(0, 0, 0.05 * Math.sin(s.t * 6 + j))), 0.012 * Math.max(0.2, fade)); }
        }
        germ.end(); tails.end();
        // ---- 精子構造 ----
        const w = s.t * 7; spBody.rotation.z = 0.12 * Math.sin(w); tail.begin(); let prev = V(-1.42, 0, 0).applyAxisAngle(V(0, 0, 1), spBody.rotation.z);
        for (let i = 1; i <= 44; i++) { const x = -1.42 - i * 0.11, amp = 0.05 + 0.35 * (i / 44); const p = V(x, amp * Math.sin(w - i * 0.32), 0.04 * Math.cos(w - i * 0.32)); addRod(tail, prev, p, 0.045 * (1 - i / 60)); prev = p; }
        tail.end();
        // ---- 卵泡 ----
        fol.forEach((g, i) => { g.rotation.y = s.t * 0.15 + i; });
        // ---- 受精 ----
        const uf = (C.fert % 22) / 22;
        const enter = smooth((uf - 0.5) / 0.08), react = pulse(uf, 0.52, 0.64);
        zGlow.material.opacity = 0.45 * react; zGlow.visible = react > 0.01;
        SPM.forEach((sp, i) => {
          const arr = sp.arr, k = clamp(uf / arr); let r = lerp(5.2, 1.66, smooth(k));
          if (i === 0) r = uf < arr ? r : lerp(1.66, 1.1, enter);
          tmp.copy(sp.dir).multiplyScalar(r); sp.g.position.copy(tmp); Q.setFromUnitVectors(X, sp.dir.clone().negate()); sp.g.quaternion.copy(Q);
          const ww = s.t * 9 + sp.ph, live = i === 0 ? 1 - enter : 1 - smooth((uf - 0.8) / 0.1) * 0.9;
          const a = sp.ln.geometry.attributes.position;
          for (let j = 0; j < 24; j++) { const x = -0.08 - j * 0.06, amp = (0.02 + 0.09 * j / 24) * (uf > arr + 0.1 && i !== 0 ? 0.3 : 1); a.setXYZ(j, x, amp * Math.sin(ww - j * 0.5), 0); }
          a.needsUpdate = true; sp.ln.material.opacity = 0.9 * live; sp.h.scale.setScalar(i === 0 && uf > 0.56 ? 1 - smooth((uf - 0.56) / 0.04) : 1); sp.g.visible = live > 0.02 || (i === 0 && uf < 0.6);
          if (uf > 0.98) sp.g.visible = false;
        });
        aFlash.visible = uf > SPM[0].arr && uf < 0.56; aFlash.position.copy(SPM[0].dir).multiplyScalar(1.6); aFlash.scale.setScalar(0.6 + 0.6 * Math.sin(s.t * 12) ** 2);
        const pn = smooth((uf - 0.62) / 0.18), meet = smooth((uf - 0.82) / 0.06);
        mPN.visible = uf > 0.58 && meet < 1; mPN.scale.setScalar(smooth((uf - 0.58) / 0.06)); mPN.position.copy(SPM[0].dir).multiplyScalar(lerp(1.0, 0.2, pn));
        fPN.visible = meet < 1; fPN.position.set(lerp(-0.5, -0.2, pn), lerp(0.6, 0.0, pn), 0);
        if (uf < 0.62) fPN.position.set(-0.5, 0.6, 0);
        zyg.visible = meet > 0.5 && uf < 0.99; zyg.scale.setScalar(meet);
        pb2.visible = uf > 0.6 && uf < 0.99; pb2.scale.setScalar(smooth((uf - 0.6) / 0.05));
        FZ.rotation.y = Math.sin(s.t * 0.1) * 0.25;
      },
    };
  },
};
