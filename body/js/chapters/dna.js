// DNA 的運作：結構、複製、轉錄、轉譯
import { THREE, V, tissue, glow, batch, addRod, rng, smooth, clamp, lerp } from '../util.js';

const N = 30, RISE = 0.34, RAD = 1.0, TW = (Math.PI * 2) / 10.5, OB = 2.4;
const BASE_COL = { A: 0xe0524f, T: 0xe8c547, G: 0x4caf6a, C: 0x4a8fe0, U: 0xb36ad8 };
const COMP = { A: 'T', T: 'A', G: 'C', C: 'G' };
const RNA = { A: 'U', U: 'A', G: 'C', C: 'G' };

export default {
  build({ part }) {
    const T = THREE, root = new T.Group(), R = rng(21);
    const helix = new T.Group(); root.add(helix);
    const seqA = Array.from({ length: N }, () => 'ATGC'[Math.floor(R() * 4)]);
    const yOf = (i) => (i - N / 2) * RISE;
    const col = {}; for (const k in BASE_COL) col[k] = new T.Color(BASE_COL[k]);
    const cOrig = new T.Color(0x9fb3d6), cNew = new T.Color(0xe8b25a), cRNA = new T.Color(0xe8785a);

    const bead = new T.SphereGeometry(0.2, 14, 10), rodG = new T.CylinderGeometry(0.085, 0.085, 1, 8), linkG = new T.CylinderGeometry(0.06, 0.06, 1, 6);
    const mk = (g, max, o = {}) => batch(g, tissue(0xffffff, { rough: 0.35, coat: 0.6, ...o }), max);
    const bb = mk(bead, 200), rods = mk(rodG, 200), links = mk(linkG, 200);
    const nb = mk(bead, 100), nrods = mk(rodG, 100), nlinks = mk(linkG, 100);
    const mb = mk(bead, 60), mrods = mk(rodG, 60), mlinks = mk(linkG, 60);
    helix.add(bb, rods, links, nb, nrods, nlinks, mb, mrods, mlinks);
    part(bb, '糖-磷酸骨架', '每個核苷酸由一個磷酸、一個去氧核糖和一個鹼基組成。磷酸和糖交替相連，形成兩條像扶手一樣的骨架，方向相反（反向平行）。', { at: [1.0, 4.5, 0] });
    part(rods, '鹼基對', '兩股之間的「梯子橫檔」：A 只和 T 配對（兩個氫鍵），G 只和 C 配對（三個氫鍵）。這種互補配對是 DNA 能被精準複製的祕密。', { at: [0, 1.5, 0] });
    part(nb, '新合成的 DNA 股', 'DNA 聚合酶依照舊股的序列，一個一個接上互補的新核苷酸（金色）。每個子代 DNA 都保留一條舊股、一條新股，稱為「半保留複製」。', { at: [-1.9, -4, 0] });
    part(mb, 'mRNA', '信使 RNA：轉錄出來的基因副本，單股、用 U（尿嘧啶）取代 T。它會離開細胞核，把遺傳訊息帶到細胞質中的核糖體。', { at: [2.6, 3.4, 1] });

    const helicase = new T.Mesh(new T.TorusGeometry(1.3, 0.32, 16, 40), tissue(0xf0a050, { opacity: 0.75, rough: 0.5 })); helicase.rotation.x = Math.PI / 2; helix.add(helicase);
    part(helicase, 'DNA 解旋酶', '像拉鍊頭一樣在 DNA 上前進，消耗 ATP 打斷鹼基之間的氫鍵，把雙股解開，形成「複製叉」。');
    const pols = new T.Group(); helix.add(pols);
    const polA = new T.Mesh(new T.SphereGeometry(0.75, 24, 18), tissue(0x4fc6b4, { opacity: 0.55 })), polB = polA.clone(); pols.add(polA, polB);
    part(pols, 'DNA 聚合酶', '讀取舊股、接上互補核苷酸的酵素，每秒可加約 50 個鹼基，而且會「校對」，錯誤率只有約十億分之一。');
    const rnap = new T.Mesh(new T.SphereGeometry(1.5, 32, 24), tissue(0xa07ad8, { opacity: 0.42 })); rnap.scale.set(1, 1.3, 1); rnap.renderOrder = 3; helix.add(rnap);
    part(rnap, 'RNA 聚合酶', '找到基因起點（啟動子）後，把一小段 DNA 打開成「轉錄泡」，以其中一股為模板合成 mRNA，每秒約 20～80 個核苷酸。');
    const free = mk(bead, 40); helix.add(free); const freeD = Array.from({ length: 40 }, () => ({ p: V((R() - .5) * 7, (R() - .5) * 12, (R() - .5) * 4), v: V(R() - .5, R() - .5, R() - .5).multiplyScalar(0.3), b: 'ATGC'[Math.floor(R() * 4)] }));

    // ---- 轉譯 ----
    const TX = new T.Group(); TX.position.set(10, 0, 0); root.add(TX);
    const ribo = new T.Group(); TX.add(ribo);
    const small = new T.Mesh(new T.SphereGeometry(1, 40, 30), tissue(0x9fc4e8, { opacity: 0.4 })); small.scale.set(1.7, 0.55, 1.0); small.position.set(0.2, -1.1, 0); small.renderOrder = 3;
    const large = new T.Mesh(new T.SphereGeometry(1, 40, 30), tissue(0x7f9fd8, { opacity: 0.32 })); large.scale.set(1.95, 1.15, 1.25); large.position.set(0.2, 0.55, 0); large.renderOrder = 3;
    ribo.add(small, large); part(ribo, '核糖體', '由 RNA 和蛋白質組成的「蛋白質工廠」，分大小兩個次單位。它沿著 mRNA 每次移動 3 個鹼基（一個密碼子），每秒可接上約 5～20 個胺基酸。', { at: [0.2, 1.6, 0] });
    const codons = []; codons.push('AUG'); for (let i = 1; i < 40; i++) codons.push(Array.from({ length: 3 }, () => 'AUGC'[Math.floor(R() * 4)]).join('').replace(/^(UAA|UAG|UGA)$/, 'UGG'));
    const mrna = codons.join('');
    const tm = mk(bead, 140), trod = mk(rodG, 140), tlink = mk(linkG, 140); TX.add(tm, trod, tlink);
    const AAC = [0xe26d5a, 0x5ab4e2, 0x8ad46a, 0xe2c45a, 0xc47ae2, 0x5ae2c0, 0xe29a5a, 0xa0a0e8];
    const mkTRNA = () => {
      const g = new T.Group(); const m = tissue(0xd2a8e8, { opacity: 0.95 });
      const body = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 1.0, 12), m); body.position.y = 0.05; g.add(body);
      const arm = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.55, 12), m); arm.rotation.z = Math.PI / 2; arm.position.set(0.22, 0.42, 0); g.add(arm);
      const ac = [0, 1, 2].map((k) => { const s = new T.Mesh(new T.SphereGeometry(0.11, 10, 8), tissue(0xffffff)); s.position.set((k - 1) * 0.26, -0.5, 0); g.add(s); return s; });
      const aa = new T.Mesh(new T.SphereGeometry(0.19, 16, 12), tissue(0xffffff, { coat: 0.8 })); aa.position.y = 0.72; g.add(aa);
      TX.add(g); return { g, ac, aa, mats: [m] };
    };
    const trnas = [mkTRNA(), mkTRNA(), mkTRNA()];
    const tG = new T.Group(); TX.add(tG); trnas.forEach((t) => tG.add(t.g));
    part(tG, 'tRNA', '轉運 RNA：一端有三個鹼基的「反密碼子」，與 mRNA 的密碼子互補配對；另一端背著對應的胺基酸。');
    const chain = mk(new T.SphereGeometry(0.19, 14, 10), 30), clink = mk(linkG, 30); TX.add(chain, clink);
    part(chain, '多肽鏈', '胺基酸以肽鍵一個個接起來的長鏈，從核糖體的出口通道伸出，之後會摺疊成具有功能的立體蛋白質。', { at: [-0.6, 3.5, 0] });
    const sites = { E: -0.55, P: 0.2, A: 0.95 };
    const DS = 0.25;
    const spawn = V(2.6, 3.4, 1.4), exitP = V(-2.6, 3.2, 1.4);

    const steps = [
      { title: '雙股螺旋', text: 'DNA 是兩條反向平行的長鏈互相纏繞成的雙股螺旋，每 10.5 個鹼基對轉一圈。外側是糖-磷酸骨架，中間是鹼基對：A 配 T、G 配 C。人類每個細胞核裡約有 30 億個鹼基對，拉直約 2 公尺，卻收在直徑只有約 6 微米的細胞核裡。',
        focus: ['鹼基對', '糖-磷酸骨架'], cam: { pos: [0, 0.5, 15.5], target: [0, 0, 0] } },
      { title: 'DNA 複製', text: '細胞分裂前要把整套 DNA 複製一份。解旋酶（橘色環）像拉鍊頭一樣把雙股拉開，DNA 聚合酶（綠色）以每條舊股為模板，接上互補的新核苷酸（金色骨架）。結果得到兩條一模一樣的 DNA，各含一條舊股和一條新股——半保留複製。',
        focus: ['DNA 解旋酶', 'DNA 聚合酶', '新合成的 DNA 股'], cam: { pos: [0, 0.5, 16], target: [0, 0, 0] } },
      { title: '轉錄：DNA → mRNA', text: '要使用某個基因時，RNA 聚合酶（紫色）把那一段 DNA 局部打開，以其中一股為模板，合成一條互補的 mRNA（珊瑚色）。RNA 用 U 取代 T。合成完的 mRNA 從後方脫離，DNA 自動重新合上。',
        focus: ['RNA 聚合酶', 'mRNA'], cam: { pos: [2.5, 0.5, 14], target: [1.2, 0, 0] } },
      { title: '轉譯：mRNA → 蛋白質', text: '核糖體夾住 mRNA，每 3 個鹼基讀成一個「密碼子」。帶著反密碼子的 tRNA 進入 A 位置配對，它背的胺基酸被接到多肽鏈上；接著核糖體往前移一個密碼子，空的 tRNA 從 E 位置離開。64 種密碼子對應 20 種胺基酸，AUG 是起始密碼子。',
        focus: ['核糖體', 'tRNA', '多肽鏈'], cam: { pos: [10, 1.2, 9], target: [10, 0.6, 0] } },
      { title: '中心法則', text: 'DNA →（轉錄）→ RNA →（轉譯）→ 蛋白質，這是所有生命共用的「中心法則」。人類約有 2 萬個蛋白質編碼基因，只佔 DNA 的約 1.5%；不同細胞（神經元、肌肉、紅血球前驅細胞）用的是同一套 DNA，差別在於「開啟」了哪些基因。',
        cam: { pos: [5, 1, 21], target: [5, 0, 0] } },
    ];

    const P = V(), E = V(), Q = V(), tmpC = new T.Color();
    const hp = (cx, cz, i, off, out) => { const a = i * TW + off; return out.set(cx + RAD * Math.cos(a), yOf(i), cz + RAD * Math.sin(a)); };
    const he = (cx, cz, i, off, out) => { const a = i * TW + off; return out.set(cx + 0.1 * Math.cos(a), yOf(i), cz + 0.1 * Math.sin(a)); };
    const drawStrand = (B, Rd, L, arr, strandCol) => {
      let prev = null;
      for (const n of arr) {
        if (n.s <= 0.01) { prev = null; continue; }
        B.add(n.p, null, n.s, strandCol); addRod(Rd, n.p, n.e, n.s, col[n.b]);
        if (prev) addRod(L, prev, n.p, 1, strandCol); prev = n.p;
      }
    };

    let ang = 0, lastK = -1;
    return {
      root, steps,
      update(dt, s) {
        const st = s.step;
        ang = st === 0 ? ang + dt * 0.35 : ang * Math.max(0, 1 - dt * 2); helix.rotation.y = ang;
        for (const b of [bb, rods, links, nb, nrods, nlinks, mb, mrods, mlinks, free]) b.begin();
        const A = [], B = [], NA = [], NB = [], M = [];
        const showRep = st === 1, showTx = st === 2 || st === 4;
        helicase.visible = showRep; pols.visible = showRep; rnap.visible = showTx; free.visible = showRep;
        nb.visible = showRep; mb.visible = showTx;
        if (showRep) {
          const F = 2 + (s.stepT * 1.7) % (N + 6);
          for (let i = 0; i < N; i++) {
            const ri = N - 1 - i, sep = smooth((F - ri) / 5) * 1.0, cA = -1.9 * sep, cB = 1.9 * sep, k = clamp((F - ri - 3) / 2);
            A.push({ p: hp(cA, 0, i, 0, V()), e: he(cA, 0, i, 0, V()), b: seqA[i], s: 1 });
            B.push({ p: hp(cB, 0, i, OB, V()), e: he(cB, 0, i, OB, V()), b: COMP[seqA[i]], s: 1 });
            NA.push({ p: hp(cA, 0, i, OB, V()), e: he(cA, 0, i, OB, V()), b: COMP[seqA[i]], s: k });
            NB.push({ p: hp(cB, 0, i, 0, V()), e: he(cB, 0, i, 0, V()), b: seqA[i], s: k });
          }
          helicase.position.set(0, yOf(N - 1 - clamp(F, 0, N - 1)), 0); helicase.rotation.z += dt * 4;
          const pi = clamp(F - 3, 0, N - 1), ps = smooth((F - pi) / 5) * 1.9;
          polA.position.set(-ps, yOf(N - 1 - pi), 0); polB.position.set(ps, yOf(N - 1 - pi), 0);
          freeD.forEach((f) => { f.p.addScaledVector(f.v, dt); if (Math.abs(f.p.x) > 4) f.v.x *= -1; if (Math.abs(f.p.y) > 6.5) f.v.y *= -1; if (Math.abs(f.p.z) > 2.5) f.v.z *= -1; free.add(f.p, null, 0.6, col[f.b]); });
        } else if (showTx) {
          const Bc = -1 + (s.stepT * 1.5) % (N + 10);
          for (let i = 0; i < N; i++) {
            const ri = N - 1 - i, open = smooth(1 - Math.abs(ri - Bc) / 5), cA = -0.85 * open, cB = 0.85 * open;
            A.push({ p: hp(cA, 0, i, 0, V()), e: he(cA, 0, i, 0, V()), b: seqA[i], s: 1 });
            B.push({ p: hp(cB, 0, i, OB, V()), e: he(cB, 0, i, OB, V()), b: COMP[seqA[i]], s: 1 });
            const g = Bc - ri - 1;
            if (g > 0) {
              const paired = hp(cB, 0, i, 0, V()), pe = he(cB, 0, i, 0, V());
              const w = smooth((g - 2.5) / 1.5), gg = Math.max(0, g - 2.5);
              const ch = V(1.9 + gg * 0.4, yOf(N - 1 - Math.min(Bc, N - 1)) + 1.3 + gg * 0.06, 1.2 + 0.4 * Math.sin(gg * 0.8));
              const p = paired.lerp(ch, w), e = pe.lerp(ch.clone().add(V(0, 0.45, 0)), w);
              M.push({ p, e, b: seqA[i] === 'T' ? 'U' : seqA[i], s: 1 });
            }
          }
          rnap.position.set(0.3, yOf(N - 1 - clamp(Bc, 0, N - 1)), 0);
        } else {
          for (let i = 0; i < N; i++) {
            A.push({ p: hp(0, 0, i, 0, V()), e: he(0, 0, i, 0, V()), b: seqA[i], s: 1 });
            B.push({ p: hp(0, 0, i, OB, V()), e: he(0, 0, i, OB, V()), b: COMP[seqA[i]], s: 1 });
          }
        }
        drawStrand(bb, rods, links, A, cOrig); drawStrand(bb, rods, links, B, cOrig);
        drawStrand(nb, nrods, nlinks, NA, cNew); drawStrand(nb, nrods, nlinks, NB, cNew);
        drawStrand(mb, mrods, mlinks, M, cRNA);
        for (const b of [bb, rods, links, nb, nrods, nlinks, mb, mrods, mlinks, free]) b.end();

        // ---- 轉譯 ----
        const PER = 2.4, tt = s.t, k = Math.floor(tt / PER) % 24, q = (tt / PER) % 1;
        const shift = k * 3 * DS + 3 * DS * smooth((q - 0.6) / 0.25);
        tm.begin(); trod.begin(); tlink.begin();
        let prev = null;
        for (let j = 0; j < mrna.length; j++) {
          const xx = sites.P - DS + j * DS - shift; if (xx < -4.5 || xx > 4.5) { prev = null; continue; }
          P.set(xx, -1.0, 0.35); E.set(xx, -0.68, 0.35);
          tm.add(P, null, 0.55, cRNA); addRod(trod, P, E, 0.7, col[mrna[j]]); if (prev) addRod(tlink, prev, P, 0.8, cRNA); prev = P.clone();
        }
        tm.end(); trod.end(); tlink.end();
        if (k !== lastK) {
          lastK = k; const inc = trnas[(k + 1) % 3], cod = codons[(k + 1) % codons.length];
          inc.ac.forEach((m, i) => m.material.color.copy(col[RNA[cod[i]]])); inc.aa.material.color.setHex(AAC[(k + 1) % AAC.length]); inc.codon = k + 1;
          const cur = trnas[k % 3]; if (cur.codon == null) { const c0 = codons[k % codons.length]; cur.ac.forEach((m, i) => m.material.color.copy(col[RNA[c0[i]]])); }
        }
        const site = (x) => V(x, -0.1, 0.35);
        const inc = trnas[(k + 1) % 3], cur = trnas[k % 3], old = trnas[(k + 2) % 3];
        const off = 3 * DS * smooth((q - 0.6) / 0.25);
        if (q < 0.3) inc.g.position.lerpVectors(spawn, site(sites.A), smooth(q / 0.3)); else inc.g.position.copy(site(sites.A - off));
        inc.g.visible = true; inc.aa.visible = q < 0.45;
        cur.g.position.copy(site(sites.P - off)); cur.g.visible = true; cur.aa.visible = false;
        old.g.visible = q < 0.35; old.aa.visible = false; if (old.g.visible) old.g.position.lerpVectors(site(sites.E), exitP, smooth(q / 0.35));
        // 多肽鏈
        chain.begin(); clink.begin();
        const len = Math.min(18, k + 4 + (q > 0.45 ? 1 : 0));
        const anchor = (q > 0.45 ? inc.g.position : cur.g.position).clone().add(V(0, 0.75, 0));
        let pp = null;
        for (let m = 0; m < len; m++) {
          const p = m === 0 ? anchor.clone() : V(0.2 + Math.sin(m * 0.9) * 0.45, anchor.y + 0.4 + m * 0.36, Math.cos(m * 0.7) * 0.45);
          if (m === 1) p.x = lerp(anchor.x, p.x, 0.5);
          chain.add(p, null, 1, tmpC.setHex(AAC[(k - m + 1 + 80) % AAC.length])); if (pp) addRod(clink, pp, p, 1.4, tmpC.setHex(0xdddddd)); pp = p;
        }
        chain.end(); clink.end();
      },
    };
  },
};
