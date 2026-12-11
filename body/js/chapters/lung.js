// 肺與呼吸
import { THREE, C, V, curve, tissue, glow, organic, fbm, varTube, tubeMesh, flow, rng, smooth, clamp, lerp } from '../util.js';

export default {
  build({ part }) {
    const T = THREE, root = new T.Group(), R = rng(42);

    // ---- 肺 ----
    const lungs = [];
    const makeLung = (side, name, desc, c, rad) => {
      const geo = organic(new T.SphereGeometry(1, 64, 48), (v) => {
        let { x, y, z } = v;
        const tp = y > 0 ? 1 - 0.42 * y * y : 1; x *= tp; z *= tp;
        if (x * -side > 0) x *= 0.5;
        const yb = -0.95 + 0.55 * Math.max(0, 1 - (x * x + z * z) * 1.3); if (y < yb) y = yb;
        const n = fbm(x * 2 + side * 5, y * 2, z * 2, 3) - 0.5;
        v.set(x * rad[0] * (1 + n * 0.08), y * rad[1], z * rad[2] * (1 + n * 0.08));
      });
      const m = new T.Mesh(geo, tissue(C.lung, { opacity: 0.34, side: T.DoubleSide, rough: 0.65, sheen: 0.6 }));
      m.position.set(...c); m.renderOrder = 3; root.add(m); part(m, name, desc); lungs.push(m); return m;
    };
    makeLung(-1, '右肺', '右肺較大，分上、中、下三葉。因為肝臟在下方，右側橫膈膜位置稍高。', [-1.3, 0.25, 0], [1.1, 1.95, 0.95]);
    makeLung(1, '左肺', '左肺只有上、下兩葉，前緣有一個凹陷（心切跡）讓位給心臟。', [1.25, 0.2, 0], [1.0, 1.9, 0.9]);

    // ---- 氣管與支氣管樹 ----
    const airMat = tissue(0xeedcd2, { rough: 0.5, coat: 0.4 });
    const trachea = new T.Group(); root.add(trachea);
    trachea.add(tubeMesh([[0, 3.6, 0], [0, 2.4, 0], [0, 1.35, 0]], 0.17, tissue(0xe6cfc4, { opacity: 0.6 }), 30, 16));
    for (let y = 1.45; y < 3.5; y += 0.17) { const r = new T.Mesh(new T.TorusGeometry(0.185, 0.028, 8, 24, Math.PI * 1.6), tissue(0xf6f0e4)); r.rotation.set(Math.PI / 2, 0, Math.PI * 0.7); r.position.y = y; trachea.add(r); }
    part(trachea, '氣管', '長約 10～12 公分，由 16～20 個 C 形軟骨環撐開，後方開口處是肌肉。內壁的纖毛與黏液會把灰塵往上推出。', { at: [0.2, 2.6, 0] });

    const bron = new T.Group(); root.add(bron);
    const leaves = [];
    const inside = (p, side) => {
      const c = side < 0 ? V(-1.3, 0.1, 0) : V(1.25, 0.05, 0), r = side < 0 ? V(0.9, 1.6, 0.75) : V(0.82, 1.55, 0.7);
      const q = ((p.x - c.x) / r.x) ** 2 + ((p.y - c.y) / r.y) ** 2 + ((p.z - c.z) / r.z) ** 2;
      if (q > 0.8) p.sub(c).multiplyScalar(Math.sqrt(0.8 / q)).add(c);
    };
    const grow = (p, d, L, rad, k, chain, side) => {
      const end = p.clone().addScaledVector(d, L); inside(end, side);
      const mid = p.clone().lerp(end, 0.5).add(V(R() - .5, R() - .5, R() - .5).multiplyScalar(L * 0.15));
      bron.add(new T.Mesh(varTube(curve([p, mid, end]), (u) => rad * (1 - u * 0.25), 10, 8), airMat));
      const ch = [...chain, mid, end];
      if (k >= 4) { leaves.push({ ch, side }); return; }
      for (let i = 0; i < 2; i++) {
        const ax = V(R() - .5, R() - .5, R() - .5).normalize();
        const nd = d.clone().applyAxisAngle(ax, 0.55 + R() * 0.4).add(V(0, -0.25, 0)).normalize();
        grow(end, nd, L * 0.74, rad * 0.7, k + 1, ch, side);
      }
    };
    const mainR = [V(0, 1.35, 0), V(-0.55, 0.98, 0.02), V(-1.0, 0.65, 0)], mainL = [V(0, 1.35, 0), V(0.6, 1.08, 0), V(1.02, 0.72, 0)];
    bron.add(new T.Mesh(varTube(curve(mainR), 0.13, 16, 10), airMat), new T.Mesh(varTube(curve(mainL), 0.115, 16, 10), airMat));
    grow(mainR[2], V(-0.4, -1, 0.1), 0.75, 0.1, 1, mainR, -1); grow(mainR[2], V(-0.3, 0.8, 0.2), 0.6, 0.09, 2, mainR, -1);
    grow(mainL[2], V(0.4, -1, 0.1), 0.72, 0.09, 1, mainL, 1); grow(mainL[2], V(0.3, 0.8, -0.1), 0.6, 0.085, 2, mainL, 1);
    part(bron, '支氣管', '氣管分成左右主支氣管後，像倒過來的樹一樣再分支約 23 代，最後連到肺泡。', { at: [-1.0, 0.6, 0] });

    // 空氣流
    const airFlows = leaves.filter((_, i) => i % 2 === 0).map((l, i) => {
      const c = curve([V(0, 4.4, 0), V(0, 3.4, 0), ...l.ch]);
      const f = flow(c, { count: 9, size: 0.045, mat: glow(0xbfefff, 1.3, 0.9), spread: 0.04, seed: i * 3 + 1 }); root.add(f); return f;
    });

    // ---- 橫膈膜、肋骨、脊椎 ----
    const dia = new T.Mesh(new T.SphereGeometry(1, 56, 20, 0, Math.PI * 2, 0, 1.15), tissue(C.muscle, { opacity: 0.8, side: T.DoubleSide, sheen: 0.5 }));
    dia.scale.set(2.9, 1.1, 1.75); dia.position.y = -2.0; root.add(dia);
    part(dia, '橫膈膜', '分隔胸腔和腹腔的圓頂狀肌肉，是最主要的呼吸肌。收縮時變平、往下移，讓胸腔變大。', { at: [0, -1.0, 1.2] });
    const ribs = new T.Group(); root.add(ribs); const ribList = [];
    const ribMat = tissue(C.bone, { opacity: 0.5, rough: 0.6 });
    for (let k = 0; k < 9; k++) {
      const y0 = 2.55 - k * 0.44, W = 1.3 + Math.sin(Math.min(1, (k + 1) / 6) * Math.PI / 2) * 1.05;
      for (const s of [-1, 1]) {
        const g = new T.Group(); g.position.set(s * 0.2, y0, -1.1); ribs.add(g); ribList.push(g);
        const pts = []; for (let i = 0; i <= 16; i++) { const ph = -Math.PI / 2 + (i / 16) * Math.PI; pts.push(V(s * (W * Math.cos(ph) * 1.0 + 0.05 * i / 16), -0.35 * (Math.sin(ph) + 1) / 2, 1.1 + 1.15 * Math.sin(ph))); }
        g.add(new T.Mesh(varTube(curve(pts), 0.055, 40, 8), ribMat));
      }
    }
    const sternum = new T.Mesh(new T.BoxGeometry(0.35, 2.6, 0.12), ribMat); sternum.position.set(0, 1.15, 1.12); ribs.add(sternum);
    part(ribs, '肋骨', '12 對肋骨構成胸廓。吸氣時肋間外肌把肋骨往上、往外拉（像提起水桶的把手），胸腔前後左右都變大。', { at: [2.25, 0.6, 0.6] });
    const spine = new T.Group(); root.add(spine);
    for (let y = 2.9; y > -2.6; y -= 0.32) { const v = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.24, 16), tissue(C.bone)); v.position.set(0, y, -1.2); spine.add(v); }
    part(spine, '脊椎', '胸椎與肋骨相連，形成胸廓的後壁。', { label: false });

    // ---- 肺泡放大 ----
    const ins = new T.Group(); ins.position.set(6.3, 0.3, 0); root.add(ins);
    const alv = new T.Mesh(new T.SphereGeometry(1.15, 48, 36), tissue(0xf0b2aa, { opacity: 0.3, side: T.DoubleSide, sheen: 0.8, rough: 0.7 })); alv.renderOrder = 3; ins.add(alv);
    for (const [x, y, z] of [[1.3, 0.6, -0.3], [-1.25, 0.7, -0.4], [0.9, -1.1, -0.5], [-1.0, -1.0, -0.4]]) {
      const n = new T.Mesh(new T.SphereGeometry(0.7, 32, 24), tissue(0xf0b2aa, { opacity: 0.22, side: T.DoubleSide })); n.position.set(x, y, z); n.renderOrder = 3; ins.add(n);
    }
    ins.add(tubeMesh([[0, 2.4, 0], [0, 1.6, 0], [0, 1.05, 0]], 0.25, airMat, 12, 14));
    part(alv, '肺泡', '直徑約 0.2 毫米的小氣囊。肺泡壁只有一層扁平細胞，外面緊貼著微血管網，氣體只需穿過約 0.5 微米就能進出血液。', { at: [0, 0.4, 1.15] });
    const capG = new T.Group(); ins.add(capG); const caps = [];
    for (let i = 0; i < 3; i++) {
      const pts = []; const tilt = -0.7 + i * 0.7;
      for (let k = 0; k <= 24; k++) { const a = -2.6 + (k / 24) * 5.2; const p = V(Math.cos(a) * 1.22, Math.sin(a) * 1.22, 0).applyAxisAngle(V(1, 0, 0), tilt + 0.25).applyAxisAngle(V(0, 1, 0), i * 0.5 - 0.5); pts.push(p); }
      const c = curve(pts); caps.push(c);
      capG.add(new T.Mesh(varTube(c, 0.1, 60, 10), tissue(0xb04a52, { opacity: 0.5 })));
    }
    part(capG, '肺微血管', '包住肺泡的微血管網，紅血球一個個排隊通過，在不到 1 秒內完成氣體交換。');
    const dc = new T.Color(C.deoxy), oc = new T.Color(C.oxy);
    const rbcGeo = new T.SphereGeometry(0.075, 10, 8); rbcGeo.scale(1, 0.5, 1);
    const capFlows = caps.map((c, i) => { const f = flow(c, { count: 16, geo: rbcGeo, mat: tissue(0xffffff), seed: 70 + i, colorFn: (u, col) => col.copy(dc).lerp(oc, smooth((u - 0.25) / 0.4)) }); ins.add(f); return f; });
    // O2 / CO2 分子
    const gasN = 22;
    const o2 = new T.InstancedMesh(new T.SphereGeometry(0.06, 10, 8), glow(0x7fe0ff, 1.5), gasN), co2 = new T.InstancedMesh(new T.SphereGeometry(0.06, 10, 8), glow(0xc8c8c8, 1.1), gasN);
    o2.frustumCulled = co2.frustumCulled = false; ins.add(o2, co2);
    const mk = () => ({ a: V(), b: V(), last: 1, off: R() });
    const o2s = Array.from({ length: gasN }, mk), co2s = Array.from({ length: gasN }, mk);
    const randIn = (v) => { do { v.set(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1); } while (v.length() > 1); return v.multiplyScalar(0.8); };
    const dmy = new T.Object3D();
    const gasUpdate = (mesh, arr, t, inward) => {
      arr.forEach((g, i) => {
        const pr = (t * 0.45 + g.off) % 1;
        if (pr < g.last) { const inner = randIn(V()), cp = caps[i % 3].getPointAt((0.35 + R() * 0.4) % 1); if (inward) { g.a.copy(inner); g.b.copy(cp); } else { g.a.copy(cp); g.b.copy(inner); } }
        g.last = pr; dmy.position.lerpVectors(g.a, g.b, smooth(pr)); dmy.scale.setScalar(Math.sin(Math.PI * pr) * 1.2 + 0.1); dmy.updateMatrix(); mesh.setMatrixAt(i, dmy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    // 放大鏡連線
    const lg = new T.BufferGeometry().setFromPoints([V(1.9, -0.4, 0.5), V(5.15, 0.3, 0)]);
    const line = new T.Line(lg, new T.LineDashedMaterial({ color: 0x9fdcd2, dashSize: 0.15, gapSize: 0.1, transparent: true, opacity: 0.7 })); line.computeLineDistances(); root.add(line);
    const ring = new T.Mesh(new T.TorusGeometry(2.15, 0.02, 8, 80), glow(0x9fdcd2, 1, 0.6)); ring.position.copy(ins.position); root.add(ring);

    const steps = [
      { title: '呼吸系統概觀', text: '空氣從鼻、口進入，經咽、喉、氣管，在胸骨後方分成左右主支氣管，進入兩側的肺。右肺三葉、左肺兩葉（左邊要留空間給心臟）。成人每分鐘呼吸約 12～20 次，每次約 500 毫升（潮氣量）。右側圓圈是放大的肺泡。',
        focus: ['右肺', '左肺', '氣管'], cam: { pos: [2.6, 0.6, 14], target: [2.6, 0.3, 0] } },
      { title: '吸氣：主動的過程', text: '吸氣需要肌肉出力：橫膈膜收縮變平、下降約 1～2 公分（深呼吸可達 10 公分），肋間外肌把肋骨往上、往外拉。胸腔容積變大 → 肺內壓力低於大氣壓 → 空氣被「吸」進來。注意看橫膈膜往下、肋骨往上抬。',
        focus: ['橫膈膜', '肋骨'], cam: { pos: [-4.5, 0.3, 9], target: [0, 0, 0] } },
      { title: '呼氣：被動回彈', text: '平靜呼氣不需要出力：橫膈膜放鬆、回到圓頂狀，肺本身像橡皮筋一樣的彈性把空氣擠出。用力吹氣或咳嗽時，腹肌和肋間內肌才會加入。右上角曲線是肺內空氣量的變化。',
        focus: ['橫膈膜', '右肺', '左肺'], cam: { pos: [0, 0.5, 10], target: [0, 0, 0] } },
      { title: '支氣管樹', text: '氣管約分支 23 代，越分越細：支氣管 → 細支氣管 → 呼吸性細支氣管 → 肺泡管 → 肺泡。前 16 代只負責「輸送」空氣（約 150 毫升的死腔），之後才開始交換氣體。氣喘時，細支氣管周圍的平滑肌收縮、管道變窄，呼吸就會發出咻咻聲。',
        focus: ['氣管', '支氣管'], cam: { pos: [0.5, 2.0, 6.5], target: [0, 0.8, 0] } },
      { title: '肺泡氣體交換', text: '兩側肺約有 3～5 億個肺泡，攤開面積約 70 平方公尺（半個網球場）。氧氣（青色）順著分壓差（肺泡約 100 mmHg、缺氧血約 40 mmHg）擴散進微血管；二氧化碳（灰色）反方向擴散進肺泡、被呼出。完全不需要能量，只靠濃度差。',
        focus: ['肺泡', '肺微血管'], cam: { pos: [6.3, 0.8, 5.6], target: [6.3, 0.3, 0] } },
      { title: '血液帶走氧氣', text: '紅血球流經肺泡只停留約 0.75 秒，但通常 0.25 秒就已充飽氧氣，顏色從暗紅紫（缺氧）轉成鮮紅（含氧），再經肺靜脈回到心臟左側。想看紅血球如何抓住氧氣，請到「細胞館 → 紅血球攜氧」。',
        focus: ['肺微血管'], cam: { pos: [7.8, -0.5, 4.2], target: [6.3, 0.2, 0] } },
    ];

    const breath = (t) => { const q = (t / 4) % 1; return q < 0.4 ? smooth(q / 0.4) : 1 - smooth((q - 0.4) / 0.6); };
    let air = 0, prevB = 0, br = 0;
    return {
      root, steps,
      graph: { title: '肺內空氣量（毫升）', min: 2300, max: 3000, ticks: [2400, 2900], value: () => 2400 + 500 * br, fmt: (v) => `${Math.round(v)} mL · ${br > prevB ? '吸氣' : '呼氣'}`, color: '#8fd6ff' },
      update(dt, s) {
        prevB = br; br = breath(s.t);
        lungs.forEach((l) => { l.scale.set(1 + 0.07 * br, 1 + 0.1 * br, 1 + 0.06 * br); l.position.y = (l === lungs[0] ? 0.25 : 0.2) - 0.12 * br; });
        dia.position.y = -2.0 - 0.42 * br; dia.scale.y = 1.1 - 0.35 * br;
        ribList.forEach((r) => { r.rotation.x = -0.09 * br; });
        alv.scale.setScalar(1 + 0.06 * br);
        air += (br - prevB) * 0.9;
        airFlows.forEach((f) => { f.update(air); f.material.color.setRGB(0.75, 0.9 + 0.1 * Math.sign(br - prevB), 1).multiplyScalar(1.3); });
        capFlows.forEach((f, i) => f.update(s.t * 0.12 + i * 0.3));
        gasUpdate(o2, o2s, s.t, true); gasUpdate(co2, co2s, s.t + 0.5, false);
      },
    };
  },
};
