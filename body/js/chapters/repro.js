// 生殖器官：男性與女性生殖系統、排卵與月經週期
import { THREE, V, curve, tissue, glow, rimShell, blob, varTube, tubeMesh, flow, rng, smooth, clamp, lerp } from '../util.js';

const DAYS = 28; // 一個週期 28 秒（中速下一天一秒）

export default {
  build({ part, renderer }) {
    renderer.localClippingEnabled = true;
    const T = THREE, root = new T.Group(), R = rng(51);

    // ================= 男性 =================
    const M = new T.Group(); M.position.set(-4.2, 0, 0); M.rotation.y = 0.5; root.add(M);
    const add = (g, o) => { g.add(o); return o; };
    const bl = add(M, new T.Mesh(blob(0.8, 0.7, 0.7, 0.04, 1.2, 3), tissue(0xe8c66a, { opacity: 0.4 }))); bl.position.set(0, 1.5, -0.1); bl.renderOrder = 2;
    part(bl, '膀胱', '儲存尿液的肌肉袋。尿道從膀胱底部出發，穿過前列腺，所以男性的尿道同時是排尿和射精的通道。');
    const pr = add(M, new T.Mesh(blob(0.42, 0.34, 0.38, 0.05, 1.5, 4), tissue(0xd89a7a, { opacity: 0.8 }))); pr.position.set(0, 0.5, -0.1);
    part(pr, '前列腺', '栗子大小的腺體，包圍著尿道起始段。分泌乳白色、含 PSA 酵素與鋅、檸檬酸的液體，約佔精液的 20～30%。中老年男性常見前列腺肥大，會壓迫尿道。');
    const sv = new T.Group(); M.add(sv);
    for (const s of [-1, 1]) sv.add(new T.Mesh(varTube(curve([[s * 0.12, 0.62, -0.42], [s * 0.45, 0.85, -0.6], [s * 0.75, 1.1, -0.66], [s * 0.92, 1.38, -0.55]]), (u, a) => 0.12 + 0.03 * Math.sin(u * 40 + a * 3), 60, 12), tissue(0xd8c090)));
    part(sv, '精囊', '膀胱後方一對彎曲的囊狀腺體。分泌富含果糖（精子的能量來源）、前列腺素和凝固蛋白的黏稠液體，約佔精液的 60～70%。', { at: [0.9, 1.3, -0.5] });
    const vasG = new T.Group(); M.add(vasG); const vasC = [];
    for (const s of [-1, 1]) { const c = curve([[s * 0.5, -2.4, 0.0], [s * 0.56, -1.9, 0.02], [s * 0.62, -1.2, 0.25], [s * 0.85, -0.2, 0.45], [s * 1.05, 0.7, 0.35], [s * 1.0, 1.6, 0.0], [s * 0.75, 1.78, -0.5], [s * 0.48, 1.2, -0.66], [s * 0.24, 0.78, -0.5], [s * 0.05, 0.52, -0.2]]); vasC.push(c); vasG.add(new T.Mesh(varTube(c, 0.045, 140, 8), tissue(0xf0e6d8))); }
    part(vasG, '輸精管', '約 30～45 公分長、管壁很厚的肌肉管，從副睪經腹股溝繞過膀胱，在前列腺內與精囊的導管會合成「射精管」。結紮手術就是切斷這條管子。', { at: [-1.05, 0.7, 0.35] });
    const ur = add(M, tubeMesh([[0, 0.85, -0.1], [0, 0.5, -0.1], [0, 0.12, 0.0], [0, -0.12, 0.28], [0, -0.2, 0.48]], 0.05, tissue(0xe8b8a8))); part(ur, '尿道', '從膀胱經前列腺、骨盆底，再穿過陰莖的尿道海綿體到達開口，全長約 18～20 公分。', { at: [0.1, 0.15, 0] });
    const pn = new T.Group(); pn.position.set(0, -0.2, 0.55); pn.rotation.x = 0.25; M.add(pn);
    const cc = new T.Group(); pn.add(cc);
    for (const s of [-1, 1]) cc.add(tubeMesh([[s * 0.1, 0.05, 0.06], [s * 0.1, -0.6, 0.07], [s * 0.1, -1.3, 0.06]], 0.14, tissue(0xc98a86, { opacity: 0.85 }), 30, 14));
    part(cc, '陰莖海綿體', '陰莖背側的兩條圓柱，內部是充滿小腔隙的海綿狀組織，外面包著堅韌的白膜。勃起時腔隙充血、壓住流出的靜脈，陰莖就變硬。', { at: [0.25, -0.6, 0.1] });
    const cs = new T.Group(); pn.add(cs);
    cs.add(tubeMesh([[0, 0.15, -0.12], [0, -0.6, -0.11], [0, -1.32, -0.08]], 0.1, tissue(0xd8a49a), 30, 12));
    const gl = new T.Mesh(blob(0.22, 0.26, 0.22, 0.03, 1, 2), tissue(0xd49088)); gl.position.set(0, -1.45, 0.0); cs.add(gl);
    part(cs, '尿道海綿體與龜頭', '包住尿道的第三條海綿體，末端膨大成龜頭。勃起時它比較軟，讓尿道保持通暢；龜頭有密集的感覺神經末梢。', { at: [0, -1.45, 0.25] });
    const scr = add(M, new T.Mesh(blob(0.85, 0.62, 0.55, 0.05, 1.2, 6), tissue(0xf0c6a6, { opacity: 0.16, side: T.DoubleSide }))); scr.position.set(0, -2.05, 0.05); scr.renderOrder = 3;
    part(scr, '陰囊', '把睪丸懸在體外，溫度比體溫低約 2～3°C，最適合製造精子。天冷時提睪肌收縮把睪丸拉近身體，天熱時放鬆下垂。', { at: [0.75, -2.3, 0.2] });
    const te = new T.Group(); M.add(te); const ep = new T.Group(); M.add(ep);
    for (const s of [-1, 1]) {
      const t = new T.Mesh(blob(0.3, 0.4, 0.28, 0.03, 1, s + 7), tissue(0xece0d8, { coat: 0.5 })); t.position.set(s * 0.42, -2.05, 0.1); te.add(t);
      ep.add(new T.Mesh(varTube(curve([[s * 0.48, -1.65, -0.04], [s * 0.64, -1.85, -0.12], [s * 0.66, -2.2, -0.14], [s * 0.52, -2.42, -0.02]]), (u) => 0.1 - 0.05 * u, 30, 10), tissue(0xd8b8a0)));
    }
    part(te, '睪丸', '製造精子和睪固酮的器官。每顆睪丸裡有數百條盤曲的「曲細精管」，攤開總長可達數百公尺，青春期後每天製造數千萬到上億個精子。', { go: 'gamete' });
    part(ep, '副睪', '貼在睪丸後方、長約 6 公尺卻盤成一小團的細管。精子在這裡停留約 2 週，獲得游動能力並等待排出。', { at: [0.7, -1.95, -0.1] });
    const cw = new T.Group(); M.add(cw); for (const s of [-1, 1]) { const g = new T.Mesh(new T.SphereGeometry(0.07, 12, 10), tissue(0xe0c8a0)); g.position.set(s * 0.14, -0.1, 0.2); cw.add(g); }
    part(cw, '尿道球腺', '豌豆大小的一對小腺體，性興奮時先分泌少量透明黏液，潤滑並中和尿道裡殘留的酸性尿液。', { at: [0.25, -0.1, 0.2] });
    const sperm = vasC.map((c, i) => flow(c, { count: 26, size: 0.03, mat: glow(0xf8f4e0, 1.3), seed: 9 + i })); sperm.forEach((f) => M.add(f));

    // ================= 女性 =================
    const F = new T.Group(); F.position.set(4.2, 0, 0); root.add(F);
    const clip = [new T.Plane(V(0, 0, -1), 0)];
    const lathe = (pts, mat) => { const g = new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 48); g.scale(1, 1, 0.65); return new T.Mesh(g, mat); };
    const ut = lathe([[0.001, 1.25], [0.5, 1.2], [0.78, 0.95], [0.82, 0.6], [0.64, 0.15], [0.42, -0.2], [0.3, -0.45], [0.27, -0.75], [0.2, -0.86], [0.001, -0.87]], tissue(0xd88a86, { side: T.DoubleSide, clip, sheen: 0.5 }));
    ut.position.y = 0.2; F.add(ut);
    part(ut, '子宮', '梨形的肌肉器官，平時約 7～8 公分長，懷孕時可以撐大到容納足月胎兒。厚厚的子宮肌層在分娩時強力收縮。', { at: [0.7, 1.2, 0] });
    const endo = lathe([[0.001, 1.04], [0.32, 1.0], [0.5, 0.78], [0.42, 0.38], [0.24, 0.02], [0.12, -0.32], [0.08, -0.7], [0.001, -0.72]], tissue(0xb84a58, { side: T.DoubleSide, clip, rough: 0.7 }));
    endo.position.y = 0.2; F.add(endo);
    part(endo, '子宮內膜', '子宮內層，會隨荷爾蒙每月增厚、準備迎接受精卵；沒有懷孕就剝落排出，成為月經。右上角是內膜厚度的變化。', { at: [0, 0.75, 0] });
    const vag = add(F, tubeMesh([[0, -0.6, 0], [0, -1.3, 0.08], [0, -2.2, 0.25]], 0.26, tissue(0xe0a0a0, { opacity: 0.45, side: T.DoubleSide }), 30, 16)); vag.renderOrder = 2;
    part(vag, '子宮頸與陰道', '子宮頸是子宮下端的窄口，排卵前分泌稀薄的黏液讓精子通過，其他時候黏液黏稠，阻擋細菌。陰道是連接子宮頸與體外的肌肉管道，也是產道。', { at: [0.3, -1.4, 0.1] });
    const tubes = new T.Group(); F.add(tubes); const tubeC = [];
    for (const s of [-1, 1]) {
      const c = curve([[s * 0.68, 1.15, 0], [s * 1.2, 1.4, 0.05], [s * 1.8, 1.45, 0.1], [s * 2.3, 1.15, 0.15], [s * 2.42, 0.65, 0.2], [s * 2.2, 0.38, 0.25]]); tubeC.push(c);
      tubes.add(new T.Mesh(varTube(c, (u) => 0.05 + 0.1 * u * u, 80, 12), tissue(0xe8a8a0)));
      const end = c.getPointAt(1), dir = c.getTangentAt(1);
      for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2, f = new T.Mesh(new T.ConeGeometry(0.035, 0.28, 6), tissue(0xe8a8a0)); f.position.copy(end).addScaledVector(dir, 0.1).add(V(Math.cos(a) * 0.13, 0, Math.sin(a) * 0.13)); f.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().add(V(Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5)).normalize()); tubes.add(f); }
    }
    part(tubes, '輸卵管', '約 10～12 公分長，末端的指狀「繖部」把排出的卵子掃進管內，管壁纖毛和肌肉再把卵子送往子宮。受精通常發生在輸卵管外側較寬的「壺腹部」。', { at: [1.8, 1.65, 0.1] });
    const ov = new T.Group(); F.add(ov);
    for (const s of [-1, 1]) {
      const o = new T.Mesh(blob(0.36, 0.22, 0.24, 0.05, 2, s + 3), tissue(0xefd8c8)); o.position.set(s * 1.75, 0.3, 0.05); ov.add(o);
      for (let k = 0; k < 5; k++) { const f = new T.Mesh(new T.SphereGeometry(0.05 + R() * 0.03, 10, 8), tissue(0xf6ead8, { opacity: 0.8 })); f.position.set(s * 1.75 + (R() - .5) * 0.5, 0.3 + (R() - .5) * 0.25, 0.22); ov.add(f); }
      ov.add(tubeMesh([[s * 1.45, 0.3, 0.0], [s * 1.0, 0.45, -0.05], [s * 0.6, 0.6, -0.05]], 0.035, tissue(0xe0b8a8), 12, 6));
    }
    part(ov, '卵巢', '杏仁大小，出生時就帶著一生所有的卵（約 100～200 萬個未成熟卵泡），到青春期剩約 30～40 萬個，一生只有約 400～500 個會排出。卵巢也分泌雌激素和黃體素。', { go: 'gamete', at: [1.75, 0.55, 0.1] });
    const OVP = V(1.75 + 0.3, 0.42, 0.2);
    const fol = new T.Mesh(new T.SphereGeometry(1, 20, 16), tissue(0xfff2d8, { opacity: 0.75 })); fol.position.copy(OVP); F.add(fol);
    part(fol, '優勢卵泡', '每個週期有十幾個卵泡開始發育，通常只有一個長成直徑約 2 公分的成熟卵泡，在第 14 天左右破裂排卵。', { at: [0, 0.25, 0] });
    const egg = new T.Mesh(new T.SphereGeometry(0.07, 16, 12), glow(0xfff4e0, 1.3)); F.add(egg);
    const corona = new T.Mesh(new T.SphereGeometry(0.11, 16, 12), glow(0xffd8a0, 1.0, 0.35)); egg.add(corona);
    part(egg, '卵子', '人體最大的細胞，直徑約 0.1 毫米，肉眼勉強可見。排出後大約只能存活 12～24 小時等待受精。', { go: 'gamete', at: [0, 0.12, 0] });
    const cl = new T.Mesh(blob(0.16, 0.14, 0.14, 0.1, 3, 2), tissue(0xf0c040)); cl.position.copy(OVP); F.add(cl);
    part(cl, '黃體', '排卵後留下的卵泡變成黃色的「黃體」，分泌黃體素讓內膜維持厚實、準備著床。沒有懷孕的話約 10～14 天後萎縮，荷爾蒙下降，內膜剝落。', { at: [0, 0.2, 0] });
    const menC = curve([[0, 0.1, -0.05], [0, -0.6, -0.02], [0, -1.4, 0.08], [0, -2.25, 0.25]]);
    const men = flow(menC, { count: 30, size: 0.04, mat: tissue(0xa01828, { rough: 0.3 }), spread: 0.06, seed: 3 }); F.add(men);
    const eggPath = curve([OVP.clone().add(V(0.05, 0.05, 0)), tubeC[1].getPointAt(1), ...[0.85, 0.7, 0.5, 0.3, 0.12].map((u) => tubeC[1].getPointAt(u))]);

    const steps = [
      { title: '兩套生殖系統', text: '生殖系統負責製造生殖細胞（精子與卵子）和性荷爾蒙。左邊是男性：睪丸持續製造精子，經一連串管道與腺體送出體外。右邊是女性：卵巢每月釋放一個卵子，子宮則每月準備一次著床。所有模型都是正面看的示意，比例略有調整。',
        cam: { pos: [0, 0.2, 15], target: [0, -0.3, 0] } },
      { title: '睪丸與副睪', text: '睪丸裡盤曲的曲細精管是製造精子的工廠，管子之間的萊氏細胞分泌睪固酮。一個精子從開始分裂到成形約需 64～74 天，再到副睪裡停留約 2 週，學會游泳。睪丸掛在體外的陰囊裡，因為精子製造需要比體溫低 2～3°C 的環境。',
        focus: ['睪丸', '副睪', '陰囊'], cam: { pos: [-2.6, -1.3, 8], target: [-4.2, -1.7, 0] } },
      { title: '精子的通道與附屬腺體', text: '精子從副睪進入輸精管（白色亮點代表精子），繞過膀胱，在前列腺裡與精囊的導管會合成射精管，接上尿道。沿途的精囊、前列腺和尿道球腺加入各自的分泌液，和精子混合成精液——精子其實只佔精液體積的 1～5%。',
        focus: ['輸精管', '精囊', '前列腺', '尿道球腺'], cam: { pos: [-2.4, 1.0, 8.5], target: [-4.2, 0.3, 0] } },
      { title: '陰莖', text: '陰莖由三條海綿體組成：背側兩條陰莖海綿體負責勃起的硬度，腹側的尿道海綿體包著尿道、末端膨大成龜頭。勃起是海綿體充血造成的，沒有骨頭也沒有肌肉主動撐起。勃起、射精如何由神經、血管和肌肉協調完成，請看「射精的生理過程」章節。',
        focus: ['陰莖海綿體', '尿道海綿體與龜頭', '尿道'], cam: { pos: [-2.2, -0.7, 7.5], target: [-4.2, -1.0, 0] } },
      { title: '卵巢與排卵', text: '每個月經週期，腦下垂體分泌的濾泡刺激素讓一批卵泡開始長大，通常只有一個「優勢卵泡」成熟。第 14 天左右黃體成長激素（LH）大量分泌，卵泡破裂，卵子排出，被輸卵管繖部掃進輸卵管。留下的卵泡變成黃體。',
        focus: ['卵巢', '優勢卵泡', '輸卵管', '卵子'], cam: { pos: [6.4, 0.9, 5.6], target: [5.9, 0.6, 0] }, day: 10 },
      { title: '子宮內膜與月經週期', text: '第 1～5 天：內膜剝落，成為月經。第 6～14 天：雌激素讓內膜增厚。排卵後：黃體素讓內膜變得柔軟、充滿血管與養分，準備著床。如果卵子沒有受精，黃體萎縮、荷爾蒙下降，內膜在第 28 天後再次剝落，開始下一個週期。這裡一天約等於一秒。',
        focus: ['子宮內膜', '子宮', '黃體'], cam: { pos: [4.6, 0.2, 7.6], target: [4.2, 0, 0] }, day: 0 },
    ];

    let lt = 0, thick = 4; const tmp = V();
    const thickAt = (d) => d < 5 ? lerp(4.5, 1, smooth(d / 5)) : d < 14 ? lerp(1, 8, smooth((d - 5) / 9)) : d < 22 ? lerp(8, 12, smooth((d - 14) / 8)) : lerp(12, 4.5, smooth((d - 26) / 2.5));
    return {
      root, steps,
      graph: { title: '子宮內膜厚度（mm）', min: 0, max: 14, ticks: [5, 10], value: () => thick, fmt: (v) => { const d = Math.floor((lt % DAYS)) + 1; return `第 ${d} 天 · ${v.toFixed(1)} mm · ${d <= 5 ? '月經期' : d < 14 ? '增殖期' : d <= 15 ? '排卵' : '分泌期'}`; }, color: '#ff7a8a' },
      onStep(i, st) { if (st.day != null) lt = st.day; },
      update(dt, s) {
        lt += dt; const day = lt % DAYS;
        thick = thickAt(day); const e = 0.55 + 0.45 * (thick / 12);
        endo.scale.set(e, 0.78 + 0.22 * (thick / 12), e);
        men.visible = day < 5; men.update(s.t * 0.25);
        // 卵泡、排卵、卵子、黃體
        const fr = day < 13.8 ? lerp(0.04, 0.2, smooth(day / 13.5)) : 0; fol.visible = fr > 0; fol.scale.setScalar(fr); fol.position.copy(OVP).add(V(fr * 0.4, fr * 0.3, 0));
        const ek = (day - 13.8) / 5.5; egg.visible = ek > 0 && ek < 1;
        if (egg.visible) { eggPath.getPointAt(smooth(ek), tmp); egg.position.copy(tmp); egg.scale.setScalar(ek > 0.85 ? (1 - ek) / 0.15 : 1); }
        const ck = day > 14 ? clamp((day - 14) / 2) * (1 - smooth((day - 24) / 3.5)) : 0; cl.visible = ck > 0.01; cl.scale.setScalar(ck);
        sperm.forEach((f) => f.update(s.t * 0.03));
      },
    };
  },
};
