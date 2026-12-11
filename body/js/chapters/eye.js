// 眼睛
import { THREE, C, V, curve, tissue, glow, varTube, tubeMesh, rng, smooth, clamp, lerp } from '../util.js';

export default {
  build({ part }) {
    const T = THREE, root = new T.Group(), R = rng(5);
    const clip = [new T.Plane(V(0, 0, -1), 0.001)];
    const shell = (r, theta, color, o = {}) => new T.Mesh(new T.SphereGeometry(r, 72, 48, 0, Math.PI * 2, 0, theta).rotateZ(-Math.PI / 2), tissue(color, { side: T.DoubleSide, clip, ...o }));

    const sclera = shell(1.2, Math.PI - 0.55, C.sclera, { rough: 0.45, coat: 0.6 }); root.add(sclera);
    part(sclera, '鞏膜', '眼球最外層的白色堅韌外殼（眼白），保護眼球並讓眼外肌附著。', { at: [0.2, 1.15, -0.2] });
    const choroid = shell(1.17, Math.PI - 0.8, 0x5b2822, { rough: 0.7 }); root.add(choroid);
    part(choroid, '脈絡膜', '鞏膜內側富含血管與黑色素的一層，供應視網膜外層養分，並吸收多餘的光避免反射。', { at: [0.5, -1.05, -0.2] });
    const retina = shell(1.14, 2.1, 0xe59a72, { rough: 0.6, sheen: 0.6 }); root.add(retina);
    part(retina, '視網膜', '眼球內壁約 0.2～0.5 毫米厚的感光神經層，像相機的感光元件。中央的黃斑部與中央小凹視力最清楚。', { at: [1.1, 0.35, -0.1] });
    const cornea = new T.Mesh(new T.SphereGeometry(0.75, 48, 24, 0, Math.PI * 2, 0, 0.99).rotateZ(Math.PI / 2), tissue(0xcfe6ff, { opacity: 0.32, side: T.DoubleSide, clip, rough: 0.05, coat: 1 }));
    cornea.position.x = -0.611; cornea.renderOrder = 5; root.add(cornea);
    part(cornea, '角膜', '眼球前方透明的圓頂，沒有血管，直接從空氣和淚液取得氧氣。它提供眼睛約三分之二的屈光力；近視雷射手術就是在修整角膜的弧度。', { at: [-1.3, 0.45, 0] });
    const IR = 0.6, SEG = 64;
    const irisGeo = new T.RingGeometry(0.2, IR, SEG, 1);
    const irisCols = []; for (let i = 0; i < irisGeo.attributes.position.count; i++) { const k = 0.75 + 0.25 * R(); irisCols.push(0.32 * k, 0.48 * k, 0.62 * k); }
    irisGeo.setAttribute('color', new T.Float32BufferAttribute(irisCols, 3));
    const iris = new T.Mesh(irisGeo, tissue(0xffffff, { side: T.DoubleSide, clip, vc: true, rough: 0.6 })); iris.rotation.y = Math.PI / 2; iris.position.x = -0.9; root.add(iris);
    part(iris, '虹膜', '有顏色的環狀肌肉，中間的開口就是瞳孔。環狀肌收縮讓瞳孔變小（副交感神經），放射狀肌收縮讓瞳孔變大（交感神經）。', { at: [-0.9, 0.42, 0] });
    const setPupil = (r) => { const p = irisGeo.attributes.position; for (let j = 0; j <= SEG; j++) { const a = (j / SEG) * Math.PI * 2; p.setXYZ(j, Math.cos(a) * r, Math.sin(a) * r, 0); } p.needsUpdate = true; };
    const lens = new T.Mesh(new T.SphereGeometry(1, 48, 32), tissue(0xeef4ff, { opacity: 0.5, clip, rough: 0.1, coat: 1 })); lens.position.x = -0.66; lens.scale.set(0.3, 0.46, 0.46); lens.renderOrder = 4; root.add(lens);
    part(lens, '水晶體', '透明、有彈性的雙凸透鏡，可改變厚度來對焦。隨年齡變硬造成老花；變混濁就是白內障。');
    const cil = new T.Group(); root.add(cil);
    const ciliary = new T.Mesh(new T.TorusGeometry(0.62, 0.08, 12, 64), tissue(0x7c3b2e, { clip })); ciliary.rotation.y = Math.PI / 2; ciliary.position.x = -0.66; cil.add(ciliary);
    const zp = []; for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2; zp.push(V(-0.66, Math.cos(a) * 0.56, Math.sin(a) * 0.56), V(-0.66, Math.cos(a) * 0.46, Math.sin(a) * 0.46)); }
    const zon = new T.LineSegments(new T.BufferGeometry().setFromPoints(zp), new T.LineBasicMaterial({ color: 0xe8dcc8, clippingPlanes: clip })); cil.add(zon);
    part(cil, '睫狀肌', '環繞水晶體的肌肉，透過懸韌帶（細線）拉住水晶體。也負責分泌房水，維持眼壓。', { at: [-0.66, -0.66, 0] });
    const optic = new T.Mesh(varTube(curve([[1.05, 0, -0.2], [1.6, 0, -0.3], [2.7, 0.05, -0.45]]), 0.2, 30, 16), tissue(0xefe3c4, { clip })); root.add(optic);
    part(optic, '視神經', '約 100 萬條神經節細胞的軸突集合成束，把視覺訊號送往大腦。', { at: [2.2, 0.05, -0.4] });
    const disc = new T.Mesh(new T.SphereGeometry(0.07, 16, 12), tissue(0xfff2c8, { emissive: 0x332200 })); disc.position.set(1.12, 0, -0.2); root.add(disc);
    part(disc, '盲點', '視神經離開眼球的地方（視神經盤）沒有感光細胞，所以每隻眼睛都有一個看不見的盲點，平常由另一眼和大腦「補」起來。');
    const fovea = new T.Mesh(new T.SphereGeometry(0.05, 16, 12), tissue(0x9a4a28)); fovea.position.set(1.135, 0, 0); root.add(fovea);
    part(fovea, '中央小凹', '黃斑部正中央的小凹陷，幾乎全是錐細胞而且排列最密，負責最清晰的視力。閱讀時眼睛會不斷移動，讓字落在這裡。');

    // ---- 物體與光線 ----
    const obj = new T.Group(); root.add(obj);
    const om = tissue(0xffa04a, { emissive: 0x552200 });
    const shaft = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.7, 12), om); shaft.position.y = 0.35; obj.add(shaft);
    const head = new T.Mesh(new T.ConeGeometry(0.16, 0.25, 16), om); head.position.y = 0.82; obj.add(head);
    const H = 0.95;
    const rays = [];
    const mkRay = (color) => { const g = new T.BufferGeometry().setFromPoints([V(), V(), V(), V()]); const l = new T.Line(g, new T.LineBasicMaterial({ color, transparent: true, opacity: 0.85 })); root.add(l); return l; };
    for (const y of [0.5, 0.15, -0.25]) rays.push({ y, from: 'tip', l: mkRay(0xffd36a) });
    for (const y of [0.35, -0.35]) rays.push({ y, from: 'base', l: mkRay(0x7fe0ff) });
    const phot = Array.from({ length: rays.length * 2 }, (_, i) => { const m = new T.Mesh(new T.SphereGeometry(0.04, 10, 8), glow(i < 6 ? 0xffe08a : 0x9fefff, 2)); root.add(m); return m; });
    const img = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1, 8), glow(0xffd36a, 2)); root.add(img);
    const sun = new T.Mesh(new T.SphereGeometry(0.35, 24, 16), glow(0xfff2b0, 2, 0.9)); sun.position.set(-3.4, 1.3, 0.6); root.add(sun);
    const corneaX = (y) => -0.611 - Math.sqrt(Math.max(0, 0.5625 - y * y));
    const P = (arr, i) => V(arr[i * 3], arr[i * 3 + 1], arr[i * 3 + 2]);

    // ---- 視網膜放大 ----
    const ins = new T.Group(); ins.position.set(5.8, 0, 0); root.add(ins);
    const rpe = new T.Mesh(new T.BoxGeometry(0.3, 4.2, 1.6), tissue(0x3e1f16)); rpe.position.x = 1.75; ins.add(rpe);
    const rec = [], recG = new T.Group(), rodG = new T.Group(), coneG = new T.Group(); ins.add(recG); recG.add(rodG, coneG);
    const coneCols = [0xe0504a, 0x58c060, 0x4a78e0];
    for (let i = 0; i < 12; i++) for (let k = 0; k < 2; k++) {
      const y = -1.75 + i * 0.32 + k * 0.16, z = -0.35 + k * 0.6; const isCone = (i + k) % 4 === 1, g = new T.Group(); g.position.set(0, y, z);
      const inner = new T.Mesh(new T.CylinderGeometry(isCone ? 0.08 : 0.05, isCone ? 0.08 : 0.05, 0.7, 10).rotateZ(Math.PI / 2), tissue(0xd8c8b4)); inner.position.x = 0.45; g.add(inner);
      const col = isCone ? coneCols[(i + k) % 3] : 0x7f8fb0;
      const outer = new T.Mesh(isCone ? new T.ConeGeometry(0.09, 0.5, 12).rotateZ(Math.PI / 2) : new T.CylinderGeometry(0.055, 0.055, 0.8, 10).rotateZ(Math.PI / 2), tissue(col, { emissive: 0x000000 }));
      outer.position.x = isCone ? 1.05 : 1.2; g.add(outer);
      (isCone ? coneG : rodG).add(g); rec.push({ g, outer, tip: V(isCone ? 1.0 : 1.15, y, z), base: V(0.1, y, z), flash: 0, cone: isCone });
    }
    part(rodG, '桿細胞', '約 1.2 億個，非常敏感，單一光子就能引起反應，負責暗處與周邊視覺，但看不出顏色。內含視紫質，被光照到會分解。', { at: [1.2, 1.9, 0] });
    part(coneG, '錐細胞', '約 600 萬個，分成對紅、綠、藍光最敏感的三種，負責顏色與細節，需要較多光。色盲通常是某一種錐細胞缺少或異常。', { at: [1.05, -1.9, 0] });
    const bip = [], gang = [];
    const bipM = tissue(0xb7a3d8), ganM = tissue(0xe8c45a);
    for (let i = 0; i < 8; i++) { const m = new T.Mesh(new T.SphereGeometry(0.11, 12, 10), bipM); m.scale.set(1.8, 1, 1); m.position.set(-0.6, -1.6 + i * 0.46, 0); ins.add(m); bip.push(m.position); }
    for (let i = 0; i < 5; i++) { const m = new T.Mesh(new T.SphereGeometry(0.17, 14, 12), ganM); m.position.set(-1.5, -1.5 + i * 0.75, 0); ins.add(m); gang.push(m.position);
      ins.add(tubeMesh([m.position, V(-1.85, m.position.y + 0.2, 0), V(-1.95, 2.3, 0)], 0.025, ganM, 16, 6)); }
    const lightArrow = new T.Mesh(new T.ConeGeometry(0.18, 0.4, 16).rotateZ(-Math.PI / 2), glow(0xfff0a0, 1.2, 0.7)); lightArrow.position.set(-2.6, 2.6, 0); ins.add(lightArrow);
    const sig = Array.from({ length: 6 }, () => ({ m: (() => { const m = new T.Mesh(new T.SphereGeometry(0.06, 10, 8), glow(0xfff0a0, 2.2)); ins.add(m); return m; })(), off: R(), r: 0, last: 1 }));
    const ring = new T.Mesh(new T.TorusGeometry(2.6, 0.02, 8, 80), glow(0x9fdcd2, 1, 0.5)); ring.position.copy(ins.position); root.add(ring);
    const lg = new T.BufferGeometry().setFromPoints([V(1.2, 0.4, 0), V(3.25, 0.6, 0)]);
    const line = new T.Line(lg, new T.LineDashedMaterial({ color: 0x9fdcd2, dashSize: 0.12, gapSize: 0.08, transparent: true, opacity: 0.6 })); line.computeLineDistances(); root.add(line);

    const steps = [
      { title: '眼睛構造', text: '眼球直徑約 2.4 公分。光線依序穿過：角膜 → 前房（房水）→ 瞳孔 → 水晶體 → 玻璃體 → 抵達後方的視網膜。最外層白色的鞏膜保護眼球，中間的脈絡膜供應血液、吸收雜光。這是剖開一半的側面圖，光從左邊進來。',
        focus: ['角膜', '虹膜', '水晶體', '視網膜'], cam: { pos: [-0.4, 0.8, 5.2], target: [0, 0, 0] } },
      { title: '屈光與成像', text: '角膜提供約三分之二的屈光力，水晶體負責微調。兩者像一組凸透鏡，把來自物體每一點的光線重新聚在視網膜上的一點，形成一個上下顛倒、左右相反的縮小影像（右邊視網膜上的亮線）——大腦會自動把它「轉正」。',
        focus: ['角膜', '水晶體'], cam: { pos: [-2.9, 0.7, 8.2], target: [-2.6, 0, 0] } },
      { title: '調節：看近看遠', text: '物體慢慢移近時注意水晶體變厚。看遠時，睫狀肌放鬆、懸韌帶拉緊，水晶體被拉扁；看近時，睫狀肌收縮、懸韌帶放鬆，水晶體靠自身彈性鼓起來，折射力變強。約 40 歲後水晶體變硬、調節力下降，就出現老花眼。',
        focus: ['睫狀肌', '水晶體'], cam: { pos: [-1.8, 0.6, 6.4], target: [-1.6, 0, 0] } },
      { title: '瞳孔反射', text: '虹膜像相機的光圈：亮處瞳孔縮小（約 2 毫米），暗處放大（約 8 毫米），進光量可差 16 倍。這是由腦幹控制的自動反射——用手電筒照一隻眼睛，兩眼瞳孔會同時縮小，醫生常用它檢查腦幹功能。',
        focus: ['虹膜'], cam: { pos: [-3.6, 1.0, 2.6], target: [-0.9, 0, 0] } },
      { title: '視網膜感光', text: '右側放大圖：光（黃點）從左邊進入，竟然要先穿過神經節細胞（黃）、雙極細胞（紫），才到最深處的感光細胞。桿細胞（灰藍）負責暗處與黑白，錐細胞（紅綠藍）負責顏色與細節。感光後，訊號再反向傳回神經節細胞，沿著軸突離開。',
        focus: ['桿細胞', '錐細胞'], cam: { pos: [5.7, 0.3, 7.2], target: [5.7, 0, 0] } },
      { title: '送往大腦', text: '約 100 萬條神經節細胞的軸突匯集成視神經，從眼球後方離開；這個出口沒有感光細胞，形成「盲點」。視神經在腦下方的視交叉處，鼻側一半的纖維交叉到對側，再經視丘傳到後腦的枕葉視覺皮質。',
        focus: ['視神經', '盲點', '中央小凹'], cam: { pos: [2.6, 1.3, 4.2], target: [1.3, 0, -0.2] } },
    ];

    let D = 7, pupil = 0.24;
    return {
      root, steps,
      update(dt, s) {
        let near = 0, light = 0.4;
        if (s.step === 2) near = 0.5 - 0.5 * Math.cos(s.stepT * 0.9);
        if (s.step === 3) light = 0.5 - 0.5 * Math.cos(s.stepT * 1.2);
        D = lerp(7, 3.2, near);
        lens.scale.x = 0.27 + 0.13 * near; ciliary.scale.setScalar(1 - 0.06 * near);
        const tp = 0.33 - 0.22 * light; pupil += (tp - pupil) * Math.min(1, dt * 3); setPupil(pupil);
        sun.visible = s.step === 3; sun.material.color.setRGB(1, 0.95, 0.7).multiplyScalar(0.4 + 2.2 * light); sun.scale.setScalar(0.35 + 0.65 * light);
        obj.position.set(-D - 0.0, 0, 0);
        const yi = -H * 1.7 / (D + 0.6);
        const imgP = V(Math.sqrt(1.12 * 1.12 - yi * yi), yi, 0);
        img.position.set(imgP.x - 0.01, yi / 2, 0); img.scale.set(1, Math.abs(yi), 1);
        rays.forEach((r, i) => {
          const o = V(-D, r.from === 'tip' ? H : 0.02, 0), y = r.y * Math.min(1, pupil / 0.3);
          const c = V(corneaX(y * 1.05), y * 1.05, 0), l = V(-0.66 - lens.scale.x * 0.95, y * 0.85, 0);
          const tgt = r.from === 'tip' ? imgP : V(1.135, 0, 0);
          const pts = [o, c, l, tgt], arr = r.l.geometry.attributes.position.array;
          pts.forEach((p, k) => { arr[k * 3] = p.x; arr[k * 3 + 1] = p.y; arr[k * 3 + 2] = p.z; });
          r.l.geometry.attributes.position.needsUpdate = true;
          for (let j = 0; j < 2; j++) {
            const q = (s.t * 0.35 + j * 0.5 + i * 0.13) % 1, m = phot[i * 2 + j];
            const segLen = [o.distanceTo(c), c.distanceTo(l), l.distanceTo(tgt)], tot = segLen[0] + segLen[1] + segLen[2]; let d = q * tot, k = 0;
            while (k < 2 && d > segLen[k]) { d -= segLen[k]; k++; }
            m.position.lerpVectors(pts[k], pts[k + 1], d / segLen[k]);
          }
        });
        // 視網膜放大
        rec.forEach((r) => { r.flash = Math.max(0, r.flash - dt * 2); r.outer.scale.setScalar(1 + 0.25 * r.flash); });
        sig.forEach((g) => {
          const q = (s.t * 0.3 + g.off) % 1;
          if (q < g.last) g.r = Math.floor(R() * rec.length);
          g.last = q; const r = rec[g.r], b = bip[Math.min(7, Math.max(0, Math.round((r.base.y + 1.6) / 0.46)))], gg = gang[Math.min(4, Math.max(0, Math.round((r.base.y + 1.5) / 0.75)))];
          const start = V(-2.6, r.tip.y + 0.3, r.tip.z);
          if (q < 0.45) { g.m.position.lerpVectors(start, r.tip, q / 0.45); g.m.material.color.setRGB(2, 1.9, 1.2); }
          else { if (q < 0.5) r.flash = 1; const k = (q - 0.45) / 0.55; g.m.material.color.setRGB(0.8, 2, 1.0);
            if (k < 0.33) g.m.position.lerpVectors(r.tip, V(b.x, b.y, r.tip.z), k / 0.33); else if (k < 0.66) g.m.position.lerpVectors(V(b.x, b.y, r.tip.z), gg, (k - 0.33) / 0.33); else g.m.position.lerpVectors(gg, V(-1.95, 2.3, 0), (k - 0.66) / 0.34); }
        });
      },
    };
  },
};
