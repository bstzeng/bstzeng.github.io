// 神經元動作電位
import { THREE, V, curve, tissue, glow, blob, varTube, tubeMesh, branches, rng, smooth, clamp, lerp, gauss } from '../util.js';

const PER = 3; // 一個循環（秒）
const AY = 1.5; // 主神經元高度
const MY = -3.4; // 細胞膜放大圖高度

export default {
  build({ part }) {
    const T = THREE, root = new T.Group(), R = rng(17);
    const nm = tissue(0xd9a066, { rough: 0.5, sheen: 0.4 });

    // ---- 神經元 ----
    const soma = new T.Mesh(blob(0.75, 0.68, 0.7, 0.06, 1.5, 2), nm); soma.position.set(-7, AY, 0); root.add(soma);
    const nuc = new T.Mesh(new T.SphereGeometry(0.3, 20, 16), tissue(0x8a5ab8)); nuc.position.set(-7.1, AY + 0.05, 0.45); root.add(nuc);
    part(soma, '細胞體', '含細胞核與大部分胞器，負責製造蛋白質與神經傳導物質。它把各個樹突傳來的訊號加總，若在軸丘處超過閾值，就發出動作電位。');
    const den = new T.Group(); root.add(den); const dm = tissue(0xd9a066, { rough: 0.5 });
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.55 + i * 0.18), dir = V(Math.cos(a), Math.sin(a), (R() - .5) * 0.8);
      for (const b of branches(V(-7, AY, 0).addScaledVector(dir.clone().normalize(), 0.6), dir, 0.9, 0.12, 3, R, { spreadA: 0.55, shrink: 0.75 })) den.add(new T.Mesh(varTube(curve(b.pts), (u) => b.r * (1 - 0.3 * u), 8, 6), dm));
    }
    part(den, '樹突', '像樹枝一樣的分支，上面布滿接收其他神經元訊號的受體。一個神經元可以接收上萬個突觸輸入。', { at: [-8.3, AY + 0.9, 0] });
    const hill = new T.Mesh(new T.CylinderGeometry(0.12, 0.35, 0.8, 16).rotateZ(Math.PI / 2), nm); hill.position.set(-6.05, AY, 0); root.add(hill);
    const ax = tubeMesh([[-5.7, AY, 0], [0, AY, 0], [5.6, AY, 0]], 0.11, nm, 40, 10); root.add(ax);
    part(ax, '軸突', '把訊號從細胞體送到末梢的長纜線，粗細約 1～20 微米，長度從不到 1 毫米到 1 公尺都有。', { at: [-5.5, AY - 0.3, 0] });
    const myel = new T.Group(); root.add(myel); const nodes = [];
    const mmat = tissue(0xf3eee2, { rough: 0.45, coat: 0.5, opacity: 0.92 });
    let x = -5.45; const SEG = 1.12, GAP = 0.24;
    nodes.push(-5.6);
    while (x + SEG < 5.4) { const m = new T.Mesh(new T.CapsuleGeometry(0.27, SEG - 0.5, 6, 16).rotateZ(Math.PI / 2), mmat); m.position.set(x + SEG / 2, AY, 0); myel.add(m); x += SEG + GAP; nodes.push(x - GAP / 2); }
    part(myel, '髓鞘', '由許旺細胞（周邊神經）或寡突膠細胞（中樞）一圈圈包成的脂質絕緣層，讓訊號傳得更快、更省能量。', { at: [-1.2, AY + 0.35, 0] });
    const nodeG = new T.Group(); root.add(nodeG);
    const nodeGlow = nodes.map((nx) => { const r = new T.Mesh(new T.TorusGeometry(0.16, 0.05, 8, 20).rotateY(Math.PI / 2), tissue(0x6fd0c0, { emissive: 0x0a3a34 })); r.position.set(nx, AY, 0); nodeG.add(r);
      const g = new T.Mesh(new T.SphereGeometry(0.32, 16, 12), glow(0xfff08a, 2, 0.8)); g.position.copy(r.position); g.scale.setScalar(0.01); root.add(g); return g; });
    part(nodeG, '蘭氏結', '髓鞘之間約 1 微米寬的空隙，這裡密布電壓門控鈉通道，動作電位只在這些「站」重新產生。', { at: [nodes[3], AY - 0.35, 0] });
    const term = new T.Group(); root.add(term); const bout = [];
    for (const [tx, ty] of [[6.5, AY + 0.85], [6.75, AY], [6.5, AY - 0.85]]) {
      term.add(tubeMesh([[5.55, AY, 0], [6.0, AY + (ty - AY) * 0.5, 0], [tx - 0.15, ty, 0]], 0.07, nm, 12, 8));
      const b = new T.Mesh(new T.SphereGeometry(0.22, 16, 12), nm); b.position.set(tx, ty, 0); term.add(b); bout.push(b.position);
    }
    part(term, '軸突末梢', '軸突末端分成許多小分支，末端膨大的「突觸小體」裡裝滿神經傳導物質，與下一個細胞形成突觸。', { at: [6.6, AY + 1.1, 0] });
    const next = new T.Group(); root.add(next);
    for (const ty of [AY + 0.85, AY, AY - 0.85]) next.add(tubeMesh([[7.0, ty, 0], [7.8, ty * 0.6 + AY * 0.4, 0], [8.8, AY, 0]], 0.09, tissue(0x9fb4d8), 12, 8));
    next.add(new T.Mesh(new T.SphereGeometry(0.5, 20, 16), tissue(0x9fb4d8))); next.children[3].position.set(9.2, AY, 0);
    part(next, '下一個神經元', '接收訊號的細胞也可能是肌肉細胞或腺體細胞。', { label: false });
    const spark = new T.Mesh(new T.SphereGeometry(0.1, 12, 10), glow(0xfff6b0, 2.4)); root.add(spark);

    // ---- 細胞膜放大 ----
    const M = new T.Group(); M.position.set(-1, MY, 0); root.add(M);
    const slab = new T.Mesh(new T.BoxGeometry(7.6, 0.45, 2.6), tissue(0xe9c79a, { opacity: 0.55 })); slab.renderOrder = 2; M.add(slab);
    part(slab, '細胞膜', '由磷脂雙層構成，本身不讓離子通過；離子只能經由特定的通道或幫浦進出。', { at: [-3.5, 0.3, 1.3] });
    const lab = (txt, at) => { const g = new T.Group(); M.add(g); part(g, txt, '', { at }); };
    lab('細胞外：Na⁺ 多', [-3.2, 1.4, 0]); lab('細胞內：K⁺ 多', [-3.2, -1.4, 0]);
    const chan = (cx, color, name, desc) => {
      const g = new T.Group(); g.position.x = cx; M.add(g);
      for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; const c = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.8, 10), tissue(color)); c.position.set(Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3); g.add(c); }
      const lid = new T.Group(); const d = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.08, 20), tissue(color, { emissive: 0x111111 })); d.position.x = 0.3; lid.add(d); g.add(lid);
      part(g, name, desc); return { g, lid, open: 0 };
    };
    const na = chan(-2.2, 0x58c08a, '電壓門控鈉通道', '膜電位升到閾值時迅速打開，讓 Na⁺ 湧入；約 1 毫秒後自動「失活」關閉，在恢復之前無法再打開。');
    const k = chan(0.6, 0x9a7ae0, '電壓門控鉀通道', '比鈉通道慢一步打開，讓 K⁺ 流出細胞，把膜電位拉回負值。');
    na.lid.position.set(-0.3, 0.44, 0); k.lid.position.set(-0.3, -0.44, 0);
    const pump = new T.Mesh(blob(0.55, 0.62, 0.5, 0.08, 2, 4), tissue(0xe8a050, { rough: 0.5 })); pump.position.x = 3.1; M.add(pump);
    part(pump, '鈉鉀幫浦', '每消耗 1 個 ATP，把 3 個 Na⁺ 送出細胞、2 個 K⁺ 送進細胞，維持兩側的濃度差。大腦約一半的能量花在這裡。');
    // 離子
    const ions = [];
    const ionM = { na: new T.InstancedMesh(new T.SphereGeometry(0.09, 10, 8), glow(0xffd84a, 1.4), 40), k: new T.InstancedMesh(new T.SphereGeometry(0.1, 10, 8), glow(0xb38cff, 1.4), 40) };
    Object.values(ionM).forEach((m) => { m.frustumCulled = false; M.add(m); });
    const yRange = (side) => side > 0 ? [0.4, 1.7] : [-1.7, -0.4];
    const rp = (side) => { const [a, b] = yRange(side); return V((R() - .5) * 7, a + R() * (b - a), (R() - .5) * 2.2); };
    for (let i = 0; i < 40; i++) ions.push({ t: 'na', side: i < 32 ? 1 : -1, p: null, v: V(), anim: null });
    for (let i = 0; i < 40; i++) ions.push({ t: 'k', side: i < 32 ? -1 : 1, p: null, v: V(), anim: null });
    ions.forEach((o) => { o.p = rp(o.side); });
    const move = (list, x, fromSide, n, dur = 0.5) => {
      const c = list.filter((o) => o.side === fromSide && !o.anim).sort((a, b) => Math.abs(a.p.x - x) - Math.abs(b.p.x - x)).slice(0, n);
      c.forEach((o, i) => { o.anim = { pts: [o.p.clone(), V(x, 0.55 * fromSide, 0), V(x, -0.55 * fromSide, 0), rp(-fromSide)], t: -i * 0.06, dur }; o.side = -fromSide; });
    };

    // ---- 突觸放大 ----
    const S = new T.Group(); S.position.set(7.6, MY, 0); root.add(S);
    const bouton = new T.Mesh(new T.SphereGeometry(1.25, 40, 30), tissue(0xd9a066, { opacity: 0.32, side: T.DoubleSide })); bouton.scale.x = 0.85; bouton.position.x = -0.95; bouton.renderOrder = 3; S.add(bouton);
    part(bouton, '突觸小體', '軸突末梢膨大的部分。動作電位抵達時，電壓門控鈣通道打開，Ca²⁺ 流入觸發囊泡釋放。', { at: [-1.2, 1.2, 0] });
    const post = new T.Mesh(new T.BoxGeometry(0.3, 2.8, 2.2), tissue(0x9fb4d8, { rough: 0.6 })); post.position.x = 0.55; S.add(post);
    part(post, '突觸後細胞膜', '下一個細胞的細胞膜，上面布滿神經傳導物質的受體。突觸間隙只有約 20 奈米寬。', { label: false });
    const ves = new T.Group(); S.add(ves); const vl = [];
    for (let i = 0; i < 9; i++) { const m = new T.Mesh(new T.SphereGeometry(0.18, 16, 12), tissue(0xf4e6a0, { opacity: 0.8 })); const home = V(-1.4 + R() * 0.8, (R() - .5) * 1.6, (R() - .5) * 1.2); m.position.copy(home); ves.add(m); vl.push({ m, home, fuse: i < 3 }); }
    part(ves, '突觸囊泡', '直徑約 40 奈米的小泡，每個裝著數千個神經傳導物質分子（例如麩胺酸、多巴胺、乙醯膽鹼）。', { at: [-1.0, -0.9, 0.6] });
    const recp = new T.Group(); S.add(recp); const rg = [];
    for (let i = 0; i < 6; i++) { const y = -0.9 + (i % 3) * 0.9, z = i < 3 ? -0.4 : 0.4; const r = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.3, 10).rotateZ(Math.PI / 2), tissue(0x5a7ad0)); r.position.set(0.3, y, z); recp.add(r);
      const g = new T.Mesh(new T.SphereGeometry(0.16, 12, 10), glow(0x8affc0, 1.8, 0.8)); g.position.set(0.3, y, z); g.scale.setScalar(0.01); S.add(g); rg.push(g); }
    part(recp, '受體', '與神經傳導物質結合後打開離子通道，讓下一個細胞產生電位變化。許多藥物（抗憂鬱劑、麻醉藥）與毒素都作用在受體或回收機制上。', { at: [0.4, 1.3, 0] });
    const ntN = 50, nt = new T.InstancedMesh(new T.SphereGeometry(0.05, 8, 6), glow(0x7fe8a0, 1.6), ntN); nt.frustumCulled = false; S.add(nt);
    const ntD = Array.from({ length: ntN }, (_, i) => ({ v: i % 3, tgt: rg[i % 6].position, r: V((R() - .5) * 0.3, (R() - .5) * 0.3, (R() - .5) * 0.3) }));
    const caN = 10, ca = new T.InstancedMesh(new T.SphereGeometry(0.07, 8, 6), glow(0x9cff7a, 1.6), caN); ca.frustumCulled = false; S.add(ca);
    const caD = Array.from({ length: caN }, () => ({ a: V(0.3 + R() * 0.6, (R() - .5) * 2.4, (R() > .5 ? 1 : -1) * (1.1 + R() * 0.4)), b: V(-0.9 - R() * 0.6, (R() - .5) * 1.4, (R() - .5) * 0.8) }));

    const Vm = (q) => q < 0.15 ? -70 : q < 0.2 ? lerp(-70, -55, smooth((q - 0.15) / 0.05)) : q < 0.26 ? lerp(-55, 35, smooth((q - 0.2) / 0.06)) : q < 0.4 ? lerp(35, -80, smooth((q - 0.26) / 0.14)) : q < 0.7 ? lerp(-80, -70, smooth((q - 0.4) / 0.3)) : -70;

    const steps = [
      { title: '神經元構造', text: '神經元是會傳遞電訊號的細胞：樹突接收訊號，細胞體整合，軸突把訊號送出去，末端的突觸再傳給下一個細胞。上方是一整個神經元，下方左邊是放大的一小片細胞膜，右邊是突觸。人體最長的神經元（坐骨神經）軸突可長達 1 公尺。',
        focus: ['樹突', '細胞體', '軸突', '髓鞘', '軸突末梢'], cam: { pos: [0.6, -0.5, 19.5], target: [0.6, -0.9, 0] } },
      { title: '靜止膜電位', text: '平常細胞內比細胞外約負 70 毫伏。鈉鉀幫浦每消耗 1 個 ATP，就把 3 個鈉離子（黃）送出去、2 個鉀離子（紫）送進來，造成外面鈉多、裡面鉀多的濃度差，像一顆充好電的電池，隨時準備放電。',
        focus: ['鈉鉀幫浦', '細胞膜'], cam: { pos: [-0.6, -2.2, 8.5], target: [-0.8, -3.4, 0] } },
      { title: '去極化：鈉離子湧入', text: '當刺激讓膜電位升高到約 -55 mV（閾值），電壓門控鈉通道「啪」地打開，Na⁺ 順著濃度差和電位差湧入細胞，膜電位在不到 1 毫秒內衝到 +30～+40 mV。這是「全有全無」的：沒到閾值就不發生，一旦發生大小都一樣。',
        focus: ['電壓門控鈉通道'], cam: { pos: [-2.6, -2.6, 5.4], target: [-3.0, -3.4, 0] } },
      { title: '再極化：鉀離子流出', text: '鈉通道很快自動失活，較慢的鉀通道接著打開，K⁺ 流出細胞，膜電位掉回負值，甚至短暫低於 -70 mV（過極化）。這段期間神經元很難再次發火，稱為「不反應期」，確保訊號只會往前跑、不會倒流。',
        focus: ['電壓門控鉀通道'], cam: { pos: [0.2, -2.8, 5.4], target: [-0.4, -3.4, 0] } },
      { title: '跳躍式傳導', text: '在有髓鞘的軸突上，動作電位只在髓鞘之間的「蘭氏結」重新產生，看起來像一站一站往前跳（黃色亮點），速度可達每秒 120 公尺；沒有髓鞘的細纖維只有每秒約 1 公尺。多發性硬化症就是髓鞘被免疫系統破壞，導致訊號變慢或中斷。',
        focus: ['蘭氏結', '髓鞘'], cam: { pos: [0, 3.2, 10], target: [0, AY, 0] } },
      { title: '突觸傳遞', text: '電訊號到達軸突末梢，鈣通道打開，Ca²⁺（亮綠）流入，讓囊泡與細胞膜融合，把神經傳導物質（綠點）釋放到約 20 奈米寬的突觸間隙。傳導物質結合下一個細胞的受體，打開離子通道，把訊號接力下去；之後被分解或回收進末梢。',
        focus: ['突觸囊泡', '受體', '突觸小體'], cam: { pos: [7.4, -2.6, 5.8], target: [7.0, -3.4, 0] } },
    ];

    const dmy = new T.Object3D(); let lastQ = 0;
    return {
      root, steps,
      graph: { title: '膜電位（mV）', min: -95, max: 50, ticks: [-70, 0, 30], value: (s) => Vm((s.t / PER) % 1), fmt: (v) => `${Math.round(v)} mV`, color: '#ffd84a' },
      update(dt, s) {
        const q = (s.t / PER) % 1, wrapped = q < lastQ;
        const cross = (a) => wrapped ? (a > lastQ || a <= q) : (lastQ < a && q >= a);
        // 通道與離子事件
        if (cross(0.2)) move(ions.filter((o) => o.t === 'na'), -2.2, 1, 7);
        if (cross(0.32)) move(ions.filter((o) => o.t === 'k'), 0.6, -1, 7);
        for (const a of [0.55, 0.68, 0.81]) if (cross(a)) { move(ions.filter((o) => o.t === 'na'), 3.1, -1, 3, 0.7); move(ions.filter((o) => o.t === 'k'), 3.1, 1, 2, 0.7); }
        lastQ = q;
        const naOpen = q > 0.19 && q < 0.3 ? 1 : 0, kOpen = q > 0.31 && q < 0.5 ? 1 : 0;
        na.open += (naOpen - na.open) * Math.min(1, dt * 14); k.open += (kOpen - k.open) * Math.min(1, dt * 10);
        na.lid.rotation.z = na.open * 1.3; k.lid.rotation.z = -k.open * 1.3;
        pump.scale.setScalar(1 + 0.06 * Math.sin(s.t * 6));
        const cnt = { na: 0, k: 0 };
        ions.forEach((o) => {
          if (o.anim) {
            o.anim.t += dt; const u = clamp(o.anim.t / o.anim.dur), seg = Math.min(2, Math.floor(u * 3)), f = u * 3 - seg;
            o.p.lerpVectors(o.anim.pts[seg], o.anim.pts[seg + 1], smooth(f)); if (u >= 1) o.anim = null;
          } else {
            o.v.add(V(R() - .5, R() - .5, R() - .5).multiplyScalar(dt * 2)).multiplyScalar(0.96); o.p.addScaledVector(o.v, dt);
            const [a, b] = yRange(o.side); o.p.y = clamp(o.p.y, a, b); o.p.x = clamp(o.p.x, -3.6, 3.6); o.p.z = clamp(o.p.z, -1.2, 1.2);
          }
          dmy.position.copy(o.p); dmy.scale.setScalar(1); dmy.updateMatrix(); ionM[o.t].setMatrixAt(cnt[o.t]++, dmy.matrix);
        });
        Object.values(ionM).forEach((m) => { m.instanceMatrix.needsUpdate = true; });
        // 跳躍式傳導
        const t0 = 0.2, dtN = 0.03;
        nodeGlow.forEach((g, i) => { const a = gauss(q, t0 + i * dtN, 0.012); g.scale.setScalar(0.05 + a); g.material.opacity = a * 0.9; });
        const pk = (q - t0) / dtN;
        if (pk >= 0 && pk < nodes.length - 1) { const i = Math.floor(pk); spark.visible = true; spark.position.set(lerp(nodes[i], nodes[i + 1], pk - i), AY, 0); }
        else if (pk >= nodes.length - 1 && pk < nodes.length + 1) { spark.visible = true; const f = (pk - nodes.length + 1) / 2; spark.position.set(lerp(nodes[nodes.length - 1], 6.7, f), AY, 0); }
        else spark.visible = false;
        // 突觸
        const qa = 0.48;
        caD.forEach((c, i) => { const u = (q - qa) / 0.08; dmy.position.lerpVectors(c.a, c.b, smooth(u)); dmy.scale.setScalar(u > 0 && u < 1.6 ? 1 : 0); dmy.updateMatrix(); ca.setMatrixAt(i, dmy.matrix); });
        ca.instanceMatrix.needsUpdate = true;
        vl.forEach((v, i) => {
          if (!v.fuse) { v.m.position.copy(v.home).add(V(0, Math.sin(s.t + i) * 0.04, 0)); return; }
          const dock = V(-0.12, v.home.y * 0.6, v.home.z * 0.6), u1 = smooth((q - 0.52) / 0.08), u2 = smooth((q - 0.6) / 0.05), back = smooth((q - 0.85) / 0.12);
          v.m.position.lerpVectors(v.home, dock, u1 * (1 - back)); v.m.scale.setScalar(Math.max(0.001, 1 - u2 + back));
        });
        ntD.forEach((n, i) => {
          const src = V(-0.05, vl[n.v].home.y * 0.6, vl[n.v].home.z * 0.6);
          const u = (q - 0.6) / 0.15, r = (q - 0.8) / 0.18; let show = 1;
          if (u < 0) show = 0; else if (r < 0) dmy.position.lerpVectors(src, n.tgt.clone().add(V(-0.12, 0, 0)), smooth(u)).add(n.r); else { dmy.position.lerpVectors(n.tgt.clone().add(V(-0.12, 0, 0)), V(-0.7, n.r.y * 4, n.r.z * 4), smooth(r)).add(n.r); show = 1 - smooth(r); }
          dmy.scale.setScalar(show); dmy.updateMatrix(); nt.setMatrixAt(i, dmy.matrix);
        });
        nt.instanceMatrix.needsUpdate = true;
        rg.forEach((g) => { const a = smooth((q - 0.7) / 0.05) * (1 - smooth((q - 0.85) / 0.1)); g.scale.setScalar(0.01 + a); g.material.opacity = 0.8 * a; });
      },
    };
  },
};
