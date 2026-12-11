// 射精的生理過程：勃起 → 興奮 → 泌精 → 射出 → 消退
import { THREE, V, curve, tissue, glow, rimShell, blob, varTube, tubeMesh, peristaltic, flow, rng, smooth, clamp, lerp, pulse } from '../util.js';

const P = 40;
const PHASE = (u) => u < 0.05 ? '靜止' : u < 0.22 ? '勃起' : u < 0.44 ? '興奮期' : u < 0.58 ? '泌精期' : u < 0.76 ? '射出期' : u < 0.92 ? '消退期' : '不反應期';

export default {
  build({ part }) {
    const T = THREE, root = new T.Group(), R = rng(71);

    // ---- 脊髓與神經 ----
    const cord = tubeMesh([[-4.2, -0.8, 0], [-4.25, 2.3, 0], [-4.2, 5.4, 0]], 0.17, tissue(0xe8c45a, { emissive: 0x201800 }), 30, 12); root.add(cord);
    part(cord, '脊髓', '射精本身是脊髓反射：腰髓（約 L3～L4）有一群「脊髓射精產生器」神經元，整合感覺訊號、在適當時機同時啟動交感與體神經。大腦負責性慾、情緒和高潮感受，可以促進或抑制這個反射。', { at: [-4.2, 5.0, 0] });
    const band = (y0, y1, c) => { const m = new T.Mesh(new T.CylinderGeometry(0.26, 0.26, y1 - y0, 20, 1, true), glow(c, 1.4, 0.5)); m.material.side = T.DoubleSide; m.material.depthWrite = false; m.position.set(-4.22, (y0 + y1) / 2, 0); root.add(m); return m; };
    const bS = band(3.5, 4.6, 0xf0a040), bG = band(2.7, 3.1, 0xff70c0), bP = band(-0.1, 0.9, 0x5fd4c4);
    const nerve = (pts, c) => { const crv = curve(pts); root.add(new T.Mesh(varTube(crv, 0.035, 80, 6), tissue(c, { emissive: new T.Color(c).multiplyScalar(0.15) }))); return crv; };
    const nS = nerve([[-4.1, 4.0, 0], [-2.6, 3.4, 0.6], [-1.4, 2.5, 0.75], [-0.75, 1.75, 0.55], [-0.25, 1.1, 0.3]], 0xf0a040);
    const nP = nerve([[-4.1, 0.5, 0], [-2.5, 0.15, 0.6], [-0.6, 0.25, 0.65], [0.3, 0.3, 0.5], [0.78, -0.15, 0.3]], 0x5fd4c4);
    const nD = nerve([[-4.1, 0.1, 0], [-2.8, -0.95, 0.6], [-0.8, -1.15, 0.6], [0.35, -0.75, 0.42], [0.8, -0.5, 0.28]], 0x9ae070);
    const nerves = root.children.slice(-3);
    const nG = new T.Group(); nerves.forEach((m) => { root.remove(m); nG.add(m); }); root.add(nG);
    part(nG, '三條神經通路', '青色：副交感神經（骨盆內臟神經，來自薦髓 S2～S4）負責勃起。橘色：交感神經（腹下神經，來自胸腰髓 T10～L2）負責泌精與關閉膀胱頸。綠色：陰部神經（體神經）傳入龜頭的觸覺，並控制骨盆底肌的節律收縮。', { at: [-2.5, 0.2, 0.6] });
    const pulses = (crv, c, n) => { const m = new T.InstancedMesh(new T.SphereGeometry(0.075, 8, 6), glow(c, 1.8), n); m.frustumCulled = false; root.add(m); return { m, crv, n }; };
    const pS = pulses(nS, 0xffc070, 6), pP = pulses(nP, 0x9ff8ea, 6), pD = pulses(nD, 0xd0ff90, 6), pSen = pulses(nD, 0xfff080, 6);

    // ---- 骨盆內器官 ----
    const pub = new T.Mesh(blob(0.24, 0.55, 0.3, 0.05, 1.5, 2), tissue(0xece2cc, { opacity: 0.55 })); pub.position.set(1.3, 0.6, 0); root.add(pub);
    part(pub, '恥骨聯合', '骨盆前方左右恥骨相接處，陰莖的根部（海綿體腳）附著在恥骨下緣。');
    const bl = new T.Mesh(blob(1.0, 0.85, 0.8, 0.04, 1.2, 3), tissue(0xe8c66a, { opacity: 0.35 })); bl.position.set(0.1, 2.35, 0); bl.renderOrder = 2; root.add(bl);
    part(bl, '膀胱', '射精時膀胱頸緊閉，所以精液不會逆流進膀胱，尿液也不會混進來——勃起時很難同時排尿也是這個原因。');
    const sph = new T.Mesh(new T.TorusGeometry(0.2, 0.075, 10, 24), tissue(0xb8504a)); sph.position.set(0.05, 1.42, 0); sph.rotation.x = Math.PI / 2; root.add(sph);
    const sphG = new T.Mesh(new T.TorusGeometry(0.2, 0.1, 10, 24), glow(0xffc070, 1.5, 0.6)); sphG.position.copy(sph.position); sphG.rotation.x = Math.PI / 2; sphG.material.depthWrite = false; root.add(sphG);
    part(sph, '尿道內括約肌（膀胱頸）', '由交感神經控制的平滑肌環。泌精時強力收縮關閉，防止「逆行性射精」（精液倒流進膀胱）。攝護腺手術、糖尿病神經病變或某些藥物可能讓它關不緊。', { at: [0.35, 0, 0] });
    const pr = new T.Mesh(blob(0.55, 0.45, 0.5, 0.05, 1.5, 4), tissue(0xd89a7a, { opacity: 0.5 })); pr.position.set(0, 0.9, 0); pr.renderOrder = 2; root.add(pr);
    part(pr, '前列腺', '泌精時平滑肌收縮，擠出含 PSA、鋅和檸檬酸的乳白色液體。射精管在這裡開口進入尿道。', { at: [0.4, 0.95, 0.4] });
    const svG = new T.Group(); root.add(svG);
    for (const s of [-1, 1]) svG.add(new T.Mesh(varTube(curve([[-0.25, 0.95, s * 0.2], [-0.6, 1.35, s * 0.45], [-0.85, 1.8, s * 0.55], [-0.75, 2.2, s * 0.6]]), (u, a) => 0.13 + 0.035 * Math.sin(u * 36 + a * 3), 50, 12), tissue(0xd8c090)));
    part(svG, '精囊', '泌精時收縮，擠出精液中份量最多的成分：含果糖和凝固蛋白的黏稠液體。', { at: [-0.9, 2.0, 0.6] });
    const vasMat = peristaltic(tissue(0xf0e6d8), { amp: 0.0, freq: 28, speed: 9, sharp: 4 });
    const vasC = [-1, 1].map((s) => curve([[0.78, -1.95, s * 0.35], [0.88, -1.3, s * 0.42], [1.3, -0.1, s * 0.48], [1.55, 0.9, s * 0.52], [1.25, 2.25, s * 0.56], [0.4, 2.95, s * 0.6], [-0.45, 2.7, s * 0.55], [-0.78, 2.05, s * 0.4], [-0.6, 1.4, s * 0.25], [-0.25, 1.0, s * 0.1], [0, 0.85, 0]]));
    const vasG = new T.Group(); root.add(vasG); vasC.forEach((c) => vasG.add(new T.Mesh(varTube(c, 0.05, 160, 8), vasMat)));
    part(vasG, '輸精管', '泌精時，交感神經讓輸精管壁的平滑肌產生強力的蠕動波，把儲存在副睪尾部的精子快速送到尿道。', { at: [1.55, 0.9, 0.5] });
    const te = new T.Group(); root.add(te);
    for (const s of [-1, 1]) { const t = new T.Mesh(blob(0.32, 0.42, 0.3, 0.03, 1, s + 7), tissue(0xece0d8)); t.position.set(0.85, -2.35, s * 0.35); te.add(t);
      te.add(new T.Mesh(varTube(curve([[0.7, -1.95, s * 0.35], [0.55, -2.2, s * 0.38], [0.6, -2.65, s * 0.36]]), (u) => 0.1 - 0.04 * u, 20, 10), tissue(0xd8b8a0))); }
    const scr = new T.Mesh(blob(0.62, 0.62, 0.85, 0.05, 1.2, 6), tissue(0xf0c6a6, { opacity: 0.14, side: T.DoubleSide })); scr.position.set(0.8, -2.35, 0); scr.renderOrder = 3; te.add(scr);
    part(te, '睪丸與副睪', '精子在副睪尾部儲存待命。射精時睪丸會被提睪肌往上提、靠近身體。');
    const urC0 = curve([[0.05, 1.6, 0], [0.05, 1.25, 0], [0, 0.85, 0], [0.08, 0.4, 0], [0.35, 0.02, 0], [0.72, -0.28, 0]]);
    const ur = new T.Mesh(varTube(urC0, 0.045, 40, 8), tissue(0xe8b8a8)); root.add(ur);
    const cw = new T.Group(); root.add(cw); for (const s of [-1, 1]) { const g = new T.Mesh(new T.SphereGeometry(0.07, 12, 10), tissue(0xe0c8a0)); g.position.set(0.6, -0.4, s * 0.16); cw.add(g); }
    part(cw, '尿道球腺', '性興奮期先分泌少量透明黏液（尿道球腺液），潤滑尿道並中和殘留的酸性尿液。這些液體裡也可能帶有少量精子。', { at: [0.6, -0.4, 0.2] });

    // ---- 陰莖 ----
    const PG = new T.Group(); PG.position.set(0.75, -0.3, 0); root.add(PG);
    const ccMat = tissue(0xc99a96, { opacity: 0.8 });
    const cc = new T.Group(); PG.add(cc);
    for (const s of [-1, 1]) cc.add(tubeMesh([[0.05, 0.08, s * 0.11], [1.0, 0.09, s * 0.11], [2.0, 0.08, s * 0.1]], 0.15, ccMat, 30, 14));
    part(cc, '陰莖海綿體', '勃起的主角。內部是由平滑肌和膠原纖維構成的海綿狀網，網眼是可以充血的「海綿竇」，外面包著堅韌、幾乎不能伸展的白膜。', { at: [1.2, 0.3, 0] });
    const cs = new T.Group(); PG.add(cs);
    cs.add(new T.Mesh(varTube(curve([[-0.3, -0.14, 0], [0.4, -0.15, 0], [1.2, -0.14, 0], [2.0, -0.12, 0]]), (u) => 0.1 + 0.1 * Math.max(0, 1 - u * 4), 40, 12), tissue(0xd8a49a)));
    const gl = new T.Mesh(blob(0.26, 0.22, 0.24, 0.03, 1, 2), tissue(0xd49088)); gl.position.set(2.15, -0.02, 0); cs.add(gl);
    part(cs, '尿道海綿體與龜頭', '包住尿道，勃起時壓力較低，讓尿道保持暢通，精液才能通過。龜頭布滿感覺神經末梢。', { at: [2.2, 0.2, 0] });
    const urP = tubeMesh([[-0.3, -0.14, 0], [1.0, -0.14, 0], [2.36, -0.05, 0]], 0.03, tissue(0xf0d0c8), 30, 6); PG.add(urP);
    const bsm = new T.Mesh(blob(0.42, 0.24, 0.3, 0.05, 1.5, 5), tissue(0xb8504a, { opacity: 0.6 })); bsm.position.set(0.05, -0.2, 0); bsm.renderOrder = 2; PG.add(bsm);
    part(bsm, '球海綿體肌與坐骨海綿體肌', '包在陰莖根部的骨骼肌，屬於骨盆底肌。射出期由陰部神經驅動，大約每 0.8 秒強力收縮一次，把尿道裡的精液一陣一陣擠出去；同時把海綿體壓得更硬。', { at: [0.05, -0.5, 0.3] });
    const urLocal = curve([[-0.3, -0.14, 0], [1.0, -0.14, 0], [2.38, -0.05, 0]]);

    // ---- 粒子 ----
    const spermF = vasC.map((c, i) => flow(c, { count: 30, size: 0.03, mat: glow(0xf8f4e0, 1.3), seed: 5 + i })); spermF.forEach((f) => root.add(f));
    const svF = [-1, 1].map((s, i) => flow(curve([[-0.75, 2.2, s * 0.6], [-0.85, 1.8, s * 0.55], [-0.6, 1.35, s * 0.45], [-0.25, 0.95, s * 0.2], [0, 0.82, 0]]), { count: 18, size: 0.045, mat: tissue(0xf0e0a0, { rough: 0.3 }), seed: 20 + i })); svF.forEach((f) => root.add(f));
    const prF = [0, 1, 2, 3].map((i) => { const a = (i / 4) * Math.PI * 2; return flow(curve([[Math.cos(a) * 0.4, 0.9 + Math.sin(a) * 0.3, Math.sin(a) * 0.35], [Math.cos(a) * 0.2, 0.85, Math.sin(a) * 0.15], [0.02, 0.75, 0]]), { count: 8, size: 0.04, mat: tissue(0xf8f8f0, { rough: 0.3 }), seed: 30 + i }); }); prF.forEach((f) => root.add(f));
    const pool = new T.Mesh(new T.SphereGeometry(0.16, 16, 12), tissue(0xf4f0e4, { rough: 0.35, coat: 0.6 })); pool.position.set(0.05, 0.58, 0); pool.scale.set(1, 1.6, 1); root.add(pool);
    part(pool, '精液', '泌精期各來源的液體在尿道後段（前列腺段）混合成精液，等待射出。', { at: [0.2, 0, 0] });
    const BN = 60, bolus = new T.InstancedMesh(new T.SphereGeometry(0.05, 8, 6), tissue(0xf4f0e4, { rough: 0.35 }), BN); bolus.frustumCulled = false; root.add(bolus);
    const pre = new T.InstancedMesh(new T.SphereGeometry(0.035, 8, 6), tissue(0xdff4ff, { opacity: 0.7 }), 10); pre.frustumCulled = false; root.add(pre);
    const blood = new T.InstancedMesh(new T.SphereGeometry(0.035, 6, 5), tissue(0xd02030), 30); blood.frustumCulled = false; PG.add(blood);

    // ---- 橫切面 ----
    const XS = new T.Group(); XS.position.set(5.7, 1.0, 0); root.add(XS);
    const disc = (r, c, x, y, z = 0, seg = 32) => { const m = new T.Mesh(new T.CircleGeometry(r, seg), tissue(c, { rough: 0.6, sheen: 0.2, coat: 0.1 })); m.position.set(x, y, z); XS.add(m); return m; };
    disc(1.5, 0xf0c6a6, 0, -0.05, -0.04, 64).material.opacity = 0.35; XS.children[0].material.transparent = true;
    const tun = []; for (const s of [-1, 1]) { const t = new T.Mesh(new T.TorusGeometry(0.62, 0.05, 8, 48), tissue(0xf6f2ea)); t.position.set(s * 0.6, 0.12, 0.02); XS.add(t); tun.push(t); disc(0.6, 0xe6b0a8, s * 0.6, 0.12, 0); }
    const tunS = new T.Mesh(new T.TorusGeometry(0.36, 0.035, 8, 40), tissue(0xf6f2ea)); tunS.position.set(0, -0.78, 0.02); XS.add(tunS); disc(0.35, 0xe8bcb0, 0, -0.78, 0);
    const sinus = [], venu = [], arts = [];
    for (const s of [-1, 1]) {
      for (let i = 0; i < 26; i++) { const a = R() * Math.PI * 2, r = 0.12 + Math.sqrt(R()) * 0.36; sinus.push(disc(0.055, 0x8a1a2a, s * 0.6 + Math.cos(a) * r, 0.12 + Math.sin(a) * r, 0.01, 12)); }
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.2, m = disc(0.055, 0x3e5fae, s * 0.6 + Math.cos(a) * 0.53, 0.12 + Math.sin(a) * 0.53, 0.015, 12); m.rotation.z = a; venu.push(m); }
      arts.push(disc(0.06, 0xd8303a, s * 0.6 + s * -0.05, 0.08, 0.02, 16));
    }
    const ddv = disc(0.1, 0x3e5fae, 0, 0.83, 0.02); for (const s of [-1, 1]) { disc(0.05, 0xd8303a, s * 0.18, 0.8, 0.02, 12); disc(0.045, 0xe8c45a, s * 0.32, 0.75, 0.02, 12); }
    const urX = disc(0.06, 0x5a2a30, 0, -0.78, 0.02, 16);
    const sinG = new T.Group(), venG = new T.Group(); XS.add(sinG, venG); sinus.forEach((m) => sinG.attach(m)); venu.forEach((m) => venG.attach(m)); venG.attach(ddv);
    part(XS, '陰莖橫切面', '上方兩個圓是陰莖海綿體（白色外圈是白膜），下方小圓是尿道海綿體與尿道。最上面是深背靜脈（藍）、背動脈（紅）與背神經（黃）。', { at: [0, 1.25, 0] });
    part(sinG, '海綿竇', '海綿體裡可充血的腔隙（深紅）。勃起時一氧化氮讓周圍平滑肌放鬆，動脈血大量湧入，海綿竇脹大好幾倍。', { at: [-0.6, 0.12, 0.05] });
    part(venG, '白膜下靜脈', '海綿竇的出口（藍）。海綿竇脹大後把這些小靜脈壓扁在白膜上，血液出不去——稱為「靜脈閉鎖機制」，勃起才能維持。', { at: [0.6, 0.65, 0.05] });

    // ---- 精液組成 ----
    const CP = new T.Group(); CP.position.set(5.7, -2.3, 0); root.add(CP);
    let x0 = -2.2; const W = 4.4; const ATS = [[0, 0.55, 0], [0, -0.55, 0], [0, 0.95, 0], [0, -0.95, 0]]; let bi = 0;
    for (const [f, c, name, desc] of [[0.65, 0xf0e0a0, '精囊液（約 65%）', '黃白色、黏稠，含果糖（精子的燃料）、前列腺素和凝固蛋白，讓精液剛射出時呈凝膠狀。'], [0.28, 0xf8f8f0, '前列腺液（約 28%）', '乳白色，含 PSA（前列腺特異抗原）、鋅和檸檬酸。PSA 會在 15～30 分鐘內把凝膠狀的精液分解成液狀，讓精子能游動。'], [0.05, 0x8ab0f0, '精子（約 5%）', '每毫升約數千萬個精子，一次射精總數約數千萬到數億個。世界衛生組織的參考下限約為每毫升 1,600 萬個。'], [0.02, 0xdff4ff, '尿道球腺液（約 2%）', '最先流出的透明黏液，潤滑並中和尿道。']]) {
      const w = W * f; const b = new T.Mesh(new T.BoxGeometry(Math.max(0.06, w - 0.03), 0.6, 0.5), tissue(c, { rough: 0.4, coat: 0.5 })); b.position.set(x0 + w / 2, 0, 0); CP.add(b); part(b, name, desc, { at: ATS[bi++] }); x0 += w;
    }
    const steps = [
      { title: '參與的器官與神經', text: '這是從左側看的男性骨盆示意圖（前方在右）。射精需要血管、平滑肌、骨骼肌和腺體精準配合，由三條神經通路指揮：副交感神經（青）、交感神經（橘）、體神經（綠）。整個過程大致分成：勃起、興奮期、泌精期、射出期、消退期。右上角是陰莖海綿體內的壓力。',
        focus: ['三條神經通路', '脊髓'], cam: { pos: [1.0, 0.6, 15.5], target: [1.0, 0.1, 0] } },
      { title: '勃起：副交感神經與一氧化氮', text: '性刺激讓薦髓（S2～S4）的副交感神經活化，神經末梢和血管內皮釋放一氧化氮（NO），使海綿體動脈和海綿竇周圍的平滑肌放鬆。動脈血大量湧入、海綿竇脹大（右上橫切面），並把白膜下的小靜脈壓扁，血液進多出少，海綿體內壓升到接近血壓，陰莖就變硬、抬起。治療勃起功能障礙的藥物就是延長一氧化氮訊號的作用，仍需要性刺激才有效。',
        focus: ['陰莖海綿體', '海綿竇', '白膜下靜脈'], cam: { pos: [3.2, 0.6, 11.5], target: [3.0, 0.3, 0] }, ph: 0.04 },
      { title: '興奮期：訊號累積', text: '龜頭的觸覺經陰部神經（黃色亮點往脊髓走）傳到脊髓和大腦，興奮逐漸累積。尿道球腺先分泌少量透明液體潤滑尿道。腰髓的「脊髓射精產生器」整合這些訊號，大腦的情緒與想像可以加速，也可以抑制——這就是為什麼緊張、分心都會影響射精時間。',
        focus: ['脊髓', '尿道球腺', '三條神經通路'], cam: { pos: [-0.8, 1.0, 14], target: [-0.8, 0.5, 0] }, ph: 0.24 },
      { title: '泌精期：把精液送到尿道', text: '興奮到達閾值後，胸腰髓（T10～L2）的交感神經發出指令：輸精管產生強力蠕動，把副睪尾部的精子快速送出；精囊、前列腺收縮，把分泌液擠進尿道後段，混合成精液；同時膀胱頸緊閉，防止精液倒流進膀胱。泌精一旦開始，就會出現「快要射了、忍不住」的必然感。',
        focus: ['輸精管', '精囊', '前列腺', '尿道內括約肌（膀胱頸）', '精液'], cam: { pos: [0.4, 1.5, 8.6], target: [0.2, 1.2, 0] }, ph: 0.44 },
      { title: '射出期：節律收縮', text: '精液進入尿道後段，觸發陰部神經（體神經）的反射：骨盆底的球海綿體肌和坐骨海綿體肌約每 0.8 秒強力收縮一次，連續 3～10 次、一次比一次弱，把精液從尿道一陣一陣擠出。每次收縮時海綿體內壓會瞬間飆高到超過血壓（右上角）。高潮的愉悅感主要發生在大腦，和射精是同時但不同的兩件事。',
        focus: ['球海綿體肌與坐骨海綿體肌', '尿道海綿體與龜頭'], cam: { pos: [2.2, -0.3, 9], target: [1.6, -0.3, 0] }, ph: 0.57 },
      { title: '精液的組成', text: '一次射精約 1.5～5 毫升，大部分是腺體分泌液，精子只佔約 5% 以下。精液偏鹼性（pH 約 7.2～8），可以中和陰道的酸性環境；剛射出時呈凝膠狀，15～30 分鐘內被 PSA 液化。點擊各段看它的來源與作用。',
        focus: ['精囊液（約 65%）', '前列腺液（約 28%）', '精子（約 5%）', '尿道球腺液（約 2%）'], cam: { pos: [5.7, -1.9, 7], target: [5.7, -2.2, 0] } },
      { title: '消退與不反應期', text: '射精後交感神經讓海綿體的動脈和平滑肌收縮，血液流出，陰莖分兩階段變軟。接著進入「不反應期」：一段時間內很難再次勃起和射精，長度從幾分鐘到幾小時不等，通常隨年齡增加。勃起功能障礙有時是心血管疾病的早期警訊，早洩也很常見且可以治療，有困擾時可以看泌尿科。',
        focus: ['陰莖海綿體', '三條神經通路'], cam: { pos: [1.0, 0.6, 15.5], target: [1.0, 0.1, 0] }, ph: 0.76 },
    ];

    let lt = 0, press = 12, uu = 0; const tmp = V(), d = new T.Object3D(), cPale = new T.Color(0xc99a96), cFull = new T.Color(0xb4384a);
    const BO = Array.from({ length: BN }, () => ({ on: false, t: 0, j: V() }));
    let lastC = -1;
    const runPulses = (p, act, dir = 1, spd = 0.9) => { for (let i = 0; i < p.n; i++) { let k = (uu * P * spd + i / p.n) % 1; if (dir < 0) k = 1 - k; const vis = (i + 0.5) / p.n < act; p.crv.getPointAt(k, d.position); d.scale.setScalar(vis ? 1 : 0); d.updateMatrix(); p.m.setMatrixAt(i, d.matrix); } p.m.instanceMatrix.needsUpdate = true; };
    const urWorld = (k, out) => { // 0..0.35 固定段，0.35..1 陰莖段
      if (k < 0.35) return urC0.getPointAt(0.42 + (k / 0.35) * 0.58, out);
      urLocal.getPointAt((k - 0.35) / 0.65, out); return PG.localToWorld(out);
    };
    return {
      root, steps,
      graph: { title: '陰莖海綿體內壓（mmHg）', min: 0, max: 260, ticks: [100, 200], value: () => press, fmt: (v) => `${Math.round(v)} mmHg · ${PHASE(uu)}`, color: '#ff8a9a' },
      onStep(i, st) { if (st.ph != null) lt = st.ph * P; },
      update(dt, s) {
        lt += dt; const u = (lt % P) / P; uu = u;
        const E = smooth((u - 0.05) / 0.15) * (1 - 0.65 * smooth((u - 0.76) / 0.06)) * (1 - smooth((u - 0.86) / 0.1));
        const para = smooth((u - 0.03) / 0.04) * (1 - smooth((u - 0.74) / 0.04));
        const sens = smooth((u - 0.12) / 0.1) * (0.4 + 0.6 * smooth((u - 0.22) / 0.2)) * (1 - smooth((u - 0.6) / 0.06));
        const symp = smooth((u - 0.42) / 0.04) * (1 - 0.5 * smooth((u - 0.6) / 0.05)) * (1 - smooth((u - 0.86) / 0.04));
        const emit = smooth((u - 0.45) / 0.03) * (1 - smooth((u - 0.58) / 0.03));
        const closed = smooth((u - 0.44) / 0.03) * (1 - smooth((u - 0.77) / 0.04));
        const expel = u > 0.58 && u < 0.76; const te = (u - 0.58) * P, ci = Math.floor(te / 0.8), cph = (te % 0.8) / 0.8, amp = expel ? Math.max(0.2, 1 - ci * 0.11) : 0;
        const squeeze = expel ? amp * pulse(cph, 0, 0.4) : 0;
        // 陰莖
        PG.rotation.z = lerp(-1.3, 0.28, E); PG.scale.set(lerp(1, 1.32, E), lerp(1, 1.18, E), lerp(1, 1.18, E));
        ccMat.color.copy(cPale).lerp(cFull, E);
        bsm.scale.setScalar(1 - 0.22 * squeeze);
        press = 12 + 88 * E + 150 * squeeze;
        // 神經
        runPulses(pP, para * 0.9 + 0.05, 1); runPulses(pS, symp, 1); runPulses(pD, expel ? 1 : 0, 1, 1.4); runPulses(pSen, sens, -1);
        bP.material.opacity = 0.15 + 0.4 * para; bS.material.opacity = 0.1 + 0.45 * symp; bG.material.opacity = 0.1 + 0.6 * Math.max(sens * 0.5, symp, expel ? 1 : 0);
        // 括約肌
        sph.scale.set(1 - 0.3 * closed, 1 - 0.3 * closed, 1); sphG.visible = closed > 0.05; sphG.scale.copy(sph.scale); sphG.material.opacity = 0.6 * closed;
        // 泌精
        vasMat.userData.peri.uAmp.value = 0.03 * emit; vasMat.userData.peri.uT.value = s.t;
        spermF.forEach((f, i) => { f.userData.p = (f.userData.p || 0) + dt * (0.004 + 0.12 * emit); f.update(f.userData.p); });
        svF.forEach((f) => { f.visible = emit > 0.05; f.update(s.t * 0.35); });
        prF.forEach((f) => { f.visible = emit > 0.05; f.update(s.t * 0.5); });
        svG.scale.setScalar(1 - 0.08 * emit * (0.5 + 0.5 * Math.sin(s.t * 8)));
        const fill = smooth((u - 0.46) / 0.12) * (expel ? Math.max(0, 1 - te / (0.8 * 7)) : u < 0.58 ? 1 : 0);
        pool.visible = fill > 0.03; pool.scale.set(fill, 1.6 * fill, fill);
        // 射出：每次收縮推出一團精液
        if (expel && ci !== lastC && ci < 9) { lastC = ci; let n = Math.round(8 * amp); for (const b of BO) { if (n <= 0) break; if (!b.on) { b.on = true; b.t = -Math.random() * 0.12; b.j.set((Math.random() - .5) * 0.04, (Math.random() - .5) * 0.04, (Math.random() - .5) * 0.04); n--; } } }
        if (!expel) lastC = -1;
        BO.forEach((b, i) => { if (b.on) { b.t += dt; if (b.t > 0.6) b.on = false; }
          const k = clamp(b.t / 0.55); if (b.on && b.t > 0) { urWorld(k, d.position); d.position.add(b.j); d.scale.setScalar(k > 0.92 ? (1 - k) / 0.08 : 1); } else d.scale.setScalar(0);
          d.updateMatrix(); bolus.setMatrixAt(i, d.matrix); });
        bolus.instanceMatrix.needsUpdate = true;
        const preOn = u > 0.26 && u < 0.44;
        for (let i = 0; i < 10; i++) { const k = ((s.t * 0.15 + i / 10) % 1); if (preOn) { urWorld(0.35 + 0.65 * k, d.position); d.scale.setScalar(1); } else d.scale.setScalar(0); d.updateMatrix(); pre.setMatrixAt(i, d.matrix); }
        pre.instanceMatrix.needsUpdate = true;
        // 海綿體內血流（勃起中）
        for (let i = 0; i < 30; i++) { const k = (s.t * 0.4 + i / 30) % 1; d.position.set(0.1 + k * 1.9, 0.08 + 0.05 * Math.sin(i * 2.1), (i % 2 ? 1 : -1) * 0.11); d.scale.setScalar(E > 0.05 && E < 0.98 && u < 0.4 ? 1 : 0.0001); d.updateMatrix(); blood.setMatrixAt(i, d.matrix); }
        blood.instanceMatrix.needsUpdate = true;
        // 橫切面
        sinus.forEach((m, i) => m.scale.setScalar(1 + 1.6 * E + 0.05 * Math.sin(s.t * 2 + i)));
        venu.forEach((m) => m.scale.set(1 + 0.4 * E, 1 - 0.85 * E, 1));
        ddv.scale.set(1 + 0.3 * E, 1 - 0.6 * E, 1);
        arts.forEach((m) => m.scale.setScalar(1 + 0.9 * E));
        urX.scale.setScalar(1 + 2.2 * squeeze + 0.3 * emit);
        tun.forEach((t) => t.scale.setScalar(1 + 0.08 * E));
      },
    };
  },
};
