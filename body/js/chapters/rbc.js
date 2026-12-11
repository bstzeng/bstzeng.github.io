// 紅血球攜氧
import { THREE, C, V, curve, tissue, glow, blob, varTube, rng, smooth, clamp, lerp } from '../util.js';

export function rbcGeometry(R = 0.55) {
  const pts = [], n = 24;
  const h = (r) => 0.5 * Math.sqrt(Math.max(0, 1 - r * r)) * (0.81 + 7.83 * r * r - 4.39 * r ** 4) / 3.91;
  for (let i = 0; i <= n; i++) { const r = Math.sin((i / n) * Math.PI / 2); pts.push(new THREE.Vector2(Math.max(0.001, r) * R, h(r) * R)); }
  for (let i = n - 1; i >= 0; i--) { const r = Math.sin((i / n) * Math.PI / 2); pts.push(new THREE.Vector2(Math.max(0.001, r) * R, -h(r) * R)); }
  return new THREE.LatheGeometry(pts, 40);
}

export default {
  build({ part }) {
    const T = THREE, root = new T.Group(), R = rng(9);
    const L = 8;

    const capW = new T.Mesh(varTube(curve([[-L - 0.5, 0, 0], [0, 0, 0], [L + 0.5, 0, 0]]), 0.72, 60, 32), tissue(0xd07a78, { opacity: 0.2, side: T.DoubleSide, sheen: 0.6 }));
    capW.renderOrder = 4; root.add(capW);
    part(capW, '微血管', '最細的血管，直徑只有 5～10 微米，管壁只有一層內皮細胞，紅血球常要排成一列、折彎身體才擠得過去。全身約有 100 億條微血管。', { at: [0, 0.75, 0.3] });
    const alv = new T.Mesh(new T.SphereGeometry(2.4, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), tissue(0xf0b4ac, { opacity: 0.22, side: T.DoubleSide, sheen: 0.8 }));
    alv.position.set(-4.3, 0.75, 0); alv.renderOrder = 4; root.add(alv);
    part(alv, '肺泡', '肺泡內的氧分壓約 100 mmHg、二氧化碳約 40 mmHg；流進來的缺氧血則是氧 40、二氧化碳 46 mmHg，氣體就順著差距擴散。', { at: [-4.3, 2.6, 0] });
    const cells = new T.Group(); root.add(cells); const cellPos = [];
    for (const [x, y, z] of [[2.3, 1.55, 0], [4.4, 1.7, -0.2], [6.4, 1.5, 0.1], [2.6, -1.6, 0.1], [4.6, -1.7, 0], [6.6, -1.55, -0.1]]) {
      const m = new T.Mesh(blob(0.95, 0.75, 0.9, 0.06, 1.5, x + y), tissue(0xc76a5e, { opacity: 0.85, sheen: 0.4 })); m.position.set(x, y, z); cells.add(m); cellPos.push(m.position);
      const nuc = new T.Mesh(new T.SphereGeometry(0.28, 16, 12), tissue(0x7a3a6a)); nuc.position.set(x + 0.2, y, z + 0.3); cells.add(nuc);
    }
    part(cells, '組織細胞', '例如肌肉細胞：粒線體不斷用氧氣燃燒養分產生 ATP，同時製造二氧化碳和酸，所以組織的氧分壓只有約 40 mmHg（運動時更低）。', { at: [4.4, 2.4, 0] });

    // ---- 紅血球 ----
    const rbcG = rbcGeometry(0.55).rotateZ(Math.PI / 2);
    const rbcs = new T.Group(); root.add(rbcs);
    const deo = new T.Color(0x4a0f2a), oxy = new T.Color(0xc8181a);
    const RB = Array.from({ length: 13 }, (_, i) => { const m = new T.Mesh(rbcG, tissue(0xffffff, { rough: 0.4, coat: 0.5, sheen: 0 })); rbcs.add(m); return { m, off: (i / 13) * 2 * L, ph: R() * 6, sat: 0.75 }; });
    part(rbcs, '紅血球', '直徑約 7.5 微米的雙凹圓盤，沒有細胞核和粒線體，裡面約 2.7 億個血紅素分子。缺氧時偏暗紅紫色，充滿氧氣時鮮紅色。', { at: [0, 0.6, 0.6] });
    const satAt = (x) => x < -6.3 ? 0.75 : x < -2.6 ? lerp(0.75, 0.98, smooth((x + 6.3) / 3.7)) : x < 1.6 ? 0.98 : x < 6.6 ? lerp(0.98, 0.72, smooth((x - 1.6) / 5)) : 0.72;

    // ---- 氣體分子 ----
    const o2Geo = new T.CapsuleGeometry(0.06, 0.1, 4, 8), co2Geo = new T.CapsuleGeometry(0.06, 0.22, 4, 8);
    const gas = (n, geo, color) => { const m = new T.InstancedMesh(geo, glow(color, 1.5), n); m.frustumCulled = false; root.add(m); return m; };
    const O2in = gas(26, o2Geo, 0x7fe0ff), O2out = gas(22, o2Geo, 0x7fe0ff), CO2in = gas(22, co2Geo, 0xbdbdbd), CO2out = gas(18, co2Geo, 0xbdbdbd);
    const rand = (a, b) => a + R() * (b - a);
    const rbcNear = (x0, x1) => { const c = RB.filter((r) => r.m.position.x > x0 && r.m.position.x < x1); return c.length ? c[Math.floor(R() * c.length)] : null; };
    const sys = [
      { m: O2in, dur: 1.6, spawn: (g) => { g.a = V(rand(-6, -2.8), rand(1.0, 2.6), rand(-1.2, 1.2)); const r = rbcNear(-6.2, -3.2); g.tgt = r ? r.m : null; g.b = V(g.a.x + 0.6, 0, 0); } },
      { m: O2out, dur: 1.6, spawn: (g) => { const r = rbcNear(1.8, 6); g.a = r ? r.m.position.clone() : V(rand(2, 6), 0, 0); g.tgt = null; g.b = cellPos[Math.floor(R() * 6)].clone().add(V(rand(-.4, .4), rand(-.3, .3), rand(-.3, .3))); } },
      { m: CO2in, dur: 2.0, spawn: (g) => { g.a = cellPos[Math.floor(R() * 6)].clone().add(V(rand(-.4, .4), 0, rand(-.3, .3))); g.tgt = null; g.b = V(g.a.x + rand(0.8, 2.2), rand(-0.35, 0.35), rand(-0.35, 0.35)); } },
      { m: CO2out, dur: 1.8, spawn: (g) => { g.a = V(rand(-6, -3), rand(-0.3, 0.3), rand(-0.3, 0.3)); g.tgt = null; g.b = V(g.a.x + rand(-0.5, 0.5), rand(1.2, 2.6), rand(-1, 1)); } },
    ];
    sys.forEach((sy) => { sy.g = Array.from({ length: sy.m.count }, () => { const g = { t: R() * sy.dur }; sy.spawn(g); return g; }); });
    const dmy = new T.Object3D();

    // ---- 血紅素 ----
    const HB = new T.Group(); HB.position.set(13, 0, 0); root.add(HB);
    const d1 = new T.Group(), d2 = new T.Group(); HB.add(d1, d2);
    const sub = [[-0.62, 0.62, 0.5, 'a', d1], [0.62, -0.62, 0.5, 'a', d2], [0.62, 0.62, -0.5, 'b', d1], [-0.62, -0.62, -0.5, 'b', d2]].map(([x, y, z, k, d], i) => {
      const g = new T.Group(); g.position.set(x, y, z); d.add(g);
      const m = new T.Mesh(blob(0.95, 0.9, 0.9, 0.12, 2.2, i * 3 + 1), tissue(k === 'a' ? 0xe08080 : 0x8aa2e0, { rough: 0.6, sheen: 0.5 })); g.add(m);
      const out = V(x, y, z).normalize();
      const h = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.07, 6), tissue(0xa8323a, { coat: 0.8 })); h.position.copy(out).multiplyScalar(0.95); h.quaternion.setFromUnitVectors(V(0, 1, 0), out); g.add(h);
      const fe = new T.Mesh(new T.SphereGeometry(0.09, 12, 10), tissue(0xe8a040, { emissive: 0x402000 })); fe.position.copy(out).multiplyScalar(1.0); g.add(fe);
      const o = new T.Mesh(new T.CapsuleGeometry(0.1, 0.16, 4, 10), glow(0x7fe0ff, 1.6)); g.add(o);
      return { g, m, out, o, k };
    });
    part(d1, '血紅素（α1β1 雙體）', '血紅素由兩條 α 鏈（紅）和兩條 β 鏈（藍）組成，每條鏈都包著一個血基質。圖中這一對 α1β1 會在結合氧之後相對另一對轉動約 15°。');
    part(d2, '血紅素（α2β2 雙體）', '另一對 α2β2。四條鏈之間的接觸面在 T（緊張）型和 R（放鬆）型之間切換，這就是協同作用的結構基礎。');
    const bindT = [0.8, 2.0, 2.6, 3.0], relT = [5.0, 5.4, 5.7, 6.2];

    const steps = [
      { title: '紅血球', text: '紅血球是直徑約 7.5 微米的雙凹圓盤，沒有細胞核和粒線體——空間全部拿來裝血紅素（每顆約 2.7 億個）。雙凹形狀讓表面積更大、氣體擴散更快，也讓它能折彎擠過比自己還窄的微血管。人體約有 25 兆顆紅血球，每秒新生約 200 萬顆，每顆壽命約 120 天。',
        focus: ['紅血球'], cam: { pos: [0.5, 1.4, 7.8], target: [0, 0, 0] } },
      { title: '在肺部裝載氧氣', text: '左側是肺泡。氧氣（青色）從肺泡擴散穿過肺泡壁、血漿、紅血球膜，與血紅素結合；二氧化碳（灰色）反方向排出。離開肺時，約 97～98% 的血紅素都載滿氧氣，紅血球從暗紅紫轉成鮮紅。右上角是追蹤其中一顆紅血球的血氧飽和度。',
        focus: ['肺泡', '紅血球'], cam: { pos: [-4.2, 1.6, 7], target: [-4.2, 0.5, 0] } },
      { title: '血紅素：協同結合', text: '每個血紅素由 4 條蛋白鏈（2α + 2β）組成，各帶一個含鐵的血基質，可抓 1 個氧分子，所以一個血紅素最多帶 4 個 O₂。第一個氧最難結合；一旦結合，形狀改變（T 型 → R 型），後面幾個就越來越容易——這叫「協同作用」，讓氧合曲線呈 S 形：在肺裡容易裝滿，在組織裡容易卸下。',
        focus: ['血紅素（α1β1 雙體）', '血紅素（α2β2 雙體）'], cam: { pos: [13.5, 1.2, 6.8], target: [13, 0, 0] } },
      { title: '在組織卸下氧氣', text: '組織細胞不斷消耗氧氣、產生二氧化碳和酸，氧分壓只剩約 40 mmHg。二氧化碳、酸和體溫升高都會讓血紅素抓氧的力量變弱（波爾效應），於是越忙碌的組織拿到越多氧。安靜時血液只交出約 25% 的氧，劇烈運動的肌肉可以拿走 75% 以上。',
        focus: ['組織細胞', '紅血球'], cam: { pos: [4.4, 0.6, 7], target: [4.4, 0, 0] } },
      { title: '把二氧化碳帶回肺', text: '二氧化碳約 70% 在紅血球內被碳酸酐酶轉成碳酸氫根（HCO₃⁻）溶在血漿中，約 20% 直接黏在血紅素上，約 10% 溶在血漿裡。回到肺部時反應逆轉，CO₂ 被釋放、呼出體外。一氧化碳和血紅素的結合力是氧的 200 倍以上，會霸佔位置不放，所以 CO 中毒非常危險。',
        focus: ['微血管', '肺泡', '組織細胞'], cam: { pos: [0, 2.2, 12], target: [0, 0.2, 0] } },
    ];

    let track = 0.75;
    return {
      root, steps,
      graph: { title: '追蹤一顆紅血球的血氧飽和度（%）', min: 65, max: 102, ticks: [75, 100], value: () => track * 100, fmt: (v) => `${Math.round(v)}% · ${v > 95 ? '充飽氧氣' : v < 80 ? '缺氧血' : '交換中'}`, color: '#ff6a5a' },
      update(dt, s) {
        RB.forEach((r, i) => {
          const x = ((r.off + s.t * 1.1) % (2 * L)) - L; const p = r.m.position; p.set(x, 0.12 * Math.sin(s.t * 1.3 + r.ph), 0.12 * Math.cos(s.t * 1.1 + r.ph));
          r.m.rotation.set(0.3 * Math.sin(s.t * 0.9 + r.ph), 0.25 * Math.sin(s.t * 0.7 + r.ph), 0.2 * Math.sin(s.t * 1.2 + r.ph));
          r.sat = satAt(x); r.m.material.color.copy(deo).lerp(oxy, clamp((r.sat - 0.72) / 0.26));
          if (i === 0) track = r.sat;
        });
        sys.forEach((sy) => {
          sy.g.forEach((g, i) => {
            g.t += dt; if (g.t > sy.dur) { g.t = 0; sy.spawn(g); }
            const k = g.t / sy.dur; const b = g.tgt ? g.tgt.position : g.b;
            dmy.position.lerpVectors(g.a, b, smooth(k)); dmy.rotation.set(g.t * 2 + i, g.t * 3, 0); dmy.scale.setScalar(k > 0.85 ? (1 - k) / 0.15 : Math.min(1, k * 6));
            dmy.updateMatrix(); sy.m.setMatrixAt(i, dmy.matrix);
          });
          sy.m.instanceMatrix.needsUpdate = true;
        });
        // 血紅素結合循環（8 秒）
        const c = s.t % 8; let bound = 0;
        sub.forEach((u, i) => {
          const on = c < bindT[i] ? smooth((c - bindT[i] + 0.6) / 0.6) : c < relT[i] ? 1 : 1 - smooth((c - relT[i]) / 0.6);
          const far = u.out.clone().multiplyScalar(2.6), near = u.out.clone().multiplyScalar(1.12);
          u.o.position.lerpVectors(far, near, on); u.o.visible = on > 0.02; u.o.lookAt(u.g.localToWorld(u.out.clone().multiplyScalar(3)));
          if (on > 0.95) bound++;
        });
        d1.rotation.y += ((bound >= 1 ? 0.26 : 0) - d1.rotation.y) * Math.min(1, dt * 2);
        HB.rotation.y = Math.sin(s.t * 0.25) * 0.4;
      },
    };
  },
};
