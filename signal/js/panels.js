import { PROBE_TRACES, V_TRACE } from './layout.js';
import { PROMPT, PROMPT_TOKENS, CONTEXT_TOKENS, REPLY, CATS, DECODE_MS, FLUSH_MS } from './timeline.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const fmtMs = (ms) => {
  if (ms < 0.001) return (ms * 1e6).toFixed(0) + ' ns';
  if (ms < 1) return (ms * 1000).toFixed(ms < 0.01 ? 1 : 0) + ' µs';
  if (ms < 10) return ms.toFixed(2) + ' ms';
  return ms.toFixed(1) + ' ms';
};
function prng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s >>> 24; }; }
const hex = (arr) => arr.map((b) => b.toString(16).padStart(2, '0')).join(' ');
const cipher = (n, seed) => { const r = prng(seed); return Array.from({ length: n }, () => r()); };

// =====================================================================
// 探點：同一次電壓變化先到 A、後到 B
// =====================================================================
const BITS = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 0];
const T0 = 0.25, UI = 0.125, RISE = 0.035;
function level(tau) {
  let v = -1, prev = -1;
  for (let i = 0; i < BITS.length; i++) {
    const b = BITS[i] ? 1 : -1;
    if (b !== prev) v += (b - prev) * ss(T0 + i * UI - RISE / 2, T0 + i * UI + RISE / 2, tau);
    prev = b;
  }
  return v;
}
function probePanel(api) {
  const el = document.createElement('div');
  el.className = 'pn probe';
  const st = { xA: null, xB: null, drag: null, trace: null };
  el.innerHTML = `
    <p class="pn-k">局部放大・奈秒尺度</p>
    <h3 class="pn-t">差動走線上的探點 A、B</h3>
    <p class="pn-s" id="prName"></p>
    <svg class="prTrace" viewBox="0 0 600 150" aria-label="走線與探點，可拖曳"></svg>
    <div class="prBtns">
      <button data-f="-1">◀ 逐格 −0.05 ns</button>
      <button data-f="1">逐格 +0.05 ns ▶</button>
      <button data-r="1">探點放兩端</button>
    </div>
    <svg class="prWave" viewBox="0 0 600 300" aria-label="A、B 兩點的波形"></svg>
    <div class="prRead"></div>
    <details class="pn-more"><summary>電荷移動 vs. 訊號傳播</summary>
      <p>電壓變化以電磁場的形式沿著走線和下方的接地層前進，在電路板材料（FR‑4）中大約是光速的一半：每奈秒約 15 公分（本頁的假設值）。</p>
      <p>導線裡的電子本身只在原地附近小幅移動：平均漂移速度通常每秒不到 1 毫米。就像一整排彈珠，推第一顆時，最後一顆幾乎同時動起來，但沒有任何一顆彈珠從頭跑到尾。圖中的小點代表電荷，它們的位移已經大幅放大。</p>
    </details>`;
  const svT = el.querySelector('.prTrace'), svW = el.querySelector('.prWave'), rd = el.querySelector('.prRead');
  const X0 = 40, X1 = 560;
  const xpix = (cm, L) => X0 + (cm / L) * (X1 - X0);
  const cmOf = (px, L) => clamp(((px - X0) / (X1 - X0)) * L, 0, L);
  el.querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => api.frameStep(+b.dataset.f * 0.05)));
  el.querySelector('[data-r]').onclick = () => { const L = PROBE_TRACES[st.trace].len; st.xA = 0; st.xB = L; };
  const ptX = (e) => { const r = svT.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 600; };
  svT.addEventListener('pointerdown', (e) => {
    const L = PROBE_TRACES[st.trace].len, x = ptX(e);
    const dA = Math.abs(x - xpix(st.xA, L)), dB = Math.abs(x - xpix(st.xB, L));
    st.drag = dA <= dB ? 'A' : 'B';
    st['x' + st.drag] = Math.round(cmOf(x, L) * 2) / 2;
    svT.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  svT.addEventListener('pointermove', (e) => { if (!st.drag) return; const L = PROBE_TRACES[st.trace].len; st['x' + st.drag] = Math.round(cmOf(ptX(e), L) * 2) / 2; });
  svT.addEventListener('pointerup', () => (st.drag = null));
  return {
    el,
    update(c) {
      const id = c.probeTrace || 'pcienic';
      const tr = PROBE_TRACES[id], L = tr.len;
      if (st.trace !== id) { st.trace = id; st.xA = 0; st.xB = L; }
      el.querySelector('#prName').textContent = `${tr.name}・示意長度 ${L} 公分・假設傳播速度 ${V_TRACE} 公分／奈秒`;
      const t = c.local ?? 0;
      const span = 3;
      // 走線：沿線電壓
      let h = '';
      const N = 104;
      for (const [yy, sgn] of [[56, 1], [86, -1]]) {
        for (let i = 0; i < N; i++) {
          const cm = ((i + 0.5) / N) * L;
          const v = level(t - cm / V_TRACE) * sgn;
          const col = v > 0 ? `rgba(34,243,255,${0.25 + 0.75 * v})` : `rgba(255,79,163,${0.25 + 0.75 * -v})`;
          h += `<rect x="${(X0 + (i / N) * (X1 - X0)).toFixed(1)}" y="${yy - 5}" width="${((X1 - X0) / N + 0.6).toFixed(1)}" height="10" fill="${col}"/>`;
        }
        h += `<text x="${X0 - 8}" y="${yy + 5}" text-anchor="end" class="svs">${sgn > 0 ? 'D+' : 'D−'}</text>`;
        // 電荷（位移已放大）
        for (let i = 0; i < 14; i++) {
          const cm = ((i + 0.5) / 14) * L;
          const v = level(t - cm / V_TRACE) * sgn;
          h += `<circle cx="${(xpix(cm, L) + v * 2.2).toFixed(1)}" cy="${yy}" r="2.4" fill="#e8f4ff" opacity=".85"/>`;
        }
      }
      for (let cm = 0; cm <= L; cm++) {
        const x = xpix(cm, L);
        h += `<line x1="${x}" y1="110" x2="${x}" y2="${cm % 5 === 0 ? 120 : 115}" class="tick"/>`;
        if (cm % 5 === 0) h += `<text x="${x}" y="136" text-anchor="middle" class="svs">${cm} cm</text>`;
      }
      // 波前位置
      const front = (t - T0) * V_TRACE;
      if (front > 0 && front < L) h += `<line x1="${xpix(front, L)}" y1="34" x2="${xpix(front, L)}" y2="104" class="front"/><text x="${xpix(front, L)}" y="28" text-anchor="middle" class="svs cy">波前</text>`;
      for (const [k, cm, col] of [['A', st.xA, '#7cff6b'], ['B', st.xB, '#fcee0a']]) {
        const x = xpix(cm, L);
        h += `<g class="probe-pin"><line x1="${x}" y1="40" x2="${x}" y2="100" stroke="${col}" stroke-width="2"/><circle cx="${x}" cy="40" r="11" fill="${col}"/><text x="${x}" y="45" text-anchor="middle" class="pinlbl">${k}</text></g>`;
      }
      svT.innerHTML = h;
      // 波形
      const PX0 = 50, PX1 = 585;
      const tx = (tt) => PX0 + (tt / span) * (PX1 - PX0);
      let w = '';
      const plots = [['A', st.xA, 20, '#7cff6b'], ['B', st.xB, 150, '#fcee0a']];
      for (const [k, cm, y0, col] of plots) {
        const H = 100, mid = y0 + H / 2;
        w += `<rect x="${PX0}" y="${y0}" width="${PX1 - PX0}" height="${H}" class="plotbg"/>`;
        w += `<text x="${PX0 - 8}" y="${mid + 5}" text-anchor="end" class="svs" fill="${col}">${k}</text>`;
        w += `<text x="${PX0 + 6}" y="${y0 + 14}" class="svs dim">探點 ${k}：${cm.toFixed(1)} cm</text>`;
        let dp = '', dn = '', dd = '';
        for (let i = 0; i <= 240; i++) {
          const tt = (i / 240) * span;
          const v = level(tt - cm / V_TRACE);
          const xx = tx(tt).toFixed(1);
          dp += (i ? 'L' : 'M') + xx + ' ' + (mid - v * 18 - 18).toFixed(1);
          dn += (i ? 'L' : 'M') + xx + ' ' + (mid + v * 18 - 18).toFixed(1);
          dd += (i ? 'L' : 'M') + xx + ' ' + (mid - v * 22 + 26).toFixed(1);
        }
        w += `<path d="${dp}" class="wv p"/><path d="${dn}" class="wv n"/><path d="${dd}" class="wv d" stroke="${col}"/>`;
        const te = T0 + cm / V_TRACE;
        w += `<line x1="${tx(te)}" y1="${y0}" x2="${tx(te)}" y2="${y0 + H}" class="edge" stroke="${col}"/>`;
      }
      w += `<text x="${PX1 - 4}" y="${34}" text-anchor="end" class="svs dim">細線：D+、D−（±400 mV）　粗線：差動電壓 D+ − D−</text>`;
      for (let tt = 0; tt <= span + 1e-6; tt += 0.5) w += `<line x1="${tx(tt)}" y1="252" x2="${tx(tt)}" y2="258" class="tick"/><text x="${tx(tt)}" y="276" text-anchor="middle" class="svs">${tt.toFixed(1)}</text>`;
      w += `<text x="${PX1}" y="294" text-anchor="end" class="svs dim">時間（奈秒，A、B 共用時間軸）</text>`;
      w += `<line x1="${tx(t)}" y1="14" x2="${tx(t)}" y2="256" class="cursor"/><text x="${tx(t) + 4}" y="12" class="svs cy">${t.toFixed(2)} ns</text>`;
      svW.innerHTML = w;
      const tA = T0 + st.xA / V_TRACE, tB = T0 + st.xB / V_TRACE;
      const d = Math.abs(st.xB - st.xA);
      rd.innerHTML = `<div class="kv"><span>A 的第一個上升緣（50%）</span><b>${tA.toFixed(2)} ns</b></div>
        <div class="kv"><span>B 的第一個上升緣（50%）</span><b>${tB.toFixed(2)} ns</b></div>
        <div class="kv big"><span>時間差 Δt</span><b>${Math.abs(tB - tA).toFixed(2)} ns</b></div>
        <p class="calc">${d.toFixed(1)} 公分 ÷ ${V_TRACE} 公分／奈秒 ＝ ${(d / V_TRACE).toFixed(2)} 奈秒 ✓</p>`;
    },
  };
}

// =====================================================================
// 資料長什麼樣：明文只在端點出現
// =====================================================================
function bytesPanel() {
  const el = document.createElement('div');
  el.className = 'pn bytes';
  const utf = Array.from(new TextEncoder().encode(PROMPT));
  const json = `{"model":"demo","stream":true,"messages":[{"role":"user","content":"${PROMPT}"}]}`;
  const jsonLen = new TextEncoder().encode(json).length;
  const ct = cipher(28, 7);
  const ct2 = cipher(20, 99);
  let view = '';
  return {
    el,
    update(c) {
      const v = c.step.panelView;
      const p = c.p;
      const layers = v === 'home-out'
        ? [
          { at: 0.0, cls: 'plain', k: '🔓 明文（只在你的電腦裡）', b: `「${PROMPT}」` },
          { at: 0.12, cls: 'plain', k: 'UTF‑8 編碼：10 個字 × 3 位元組 ＝ 30 位元組', b: hex(utf.slice(0, 15)) + ' …' },
          { at: 0.3, cls: 'plain', k: `JSON 請求（${jsonLen} 位元組）`, b: json },
          { at: 0.45, cls: 'plain', k: 'HTTP/2：POST /v1/chat 的 HEADERS＋DATA 框', b: 'HEADERS（:method POST、:path /v1/chat）＋ DATA（上面的 JSON）' },
          { at: 0.6, cls: 'enc', k: '🔒 TLS 1.3 加密記錄（從這裡開始看不懂）', b: '17 03 03 01 2c | ' + hex(ct) + ' …' },
          { at: 0.72, cls: 'hdr', k: 'TCP 標頭：埠 52814 → 443', b: '序號、確認號、視窗大小…' },
          { at: 0.82, cls: 'hdr', k: 'IP 標頭：192.168.1.23 → 198.51.100.10', b: '版本 4、TTL 64、協定 6（TCP）' },
        ]
        : v === 'server-in'
          ? [
            { at: 0.0, cls: 'hdr', k: 'IP 標頭：203.0.113.25 → 198.51.100.10', b: '（來源已被家用路由器 NAT 換成對外位址）' },
            { at: 0.15, cls: 'hdr', k: 'TCP 標頭：埠 52814 → 443', b: '組回完整的資料流' },
            { at: 0.3, cls: 'enc', k: '🔒 TLS 1.3 加密記錄', b: '17 03 03 01 2c | ' + hex(ct) + ' …' },
            { at: 0.8, cls: 'plain', k: '🔓 服務端點解密（TLS 連線的另一端）', b: json },
            { at: 0.9, cls: 'plain', k: '🔓 取出 prompt', b: `「${PROMPT}」` },
          ]
          : [
            { at: 0.0, cls: 'hdr', k: 'IP 標頭：198.51.100.10 → 192.168.1.23', b: '（家用路由器查 NAT 表，換回內部位址）' },
            { at: 0.25, cls: 'hdr', k: 'TCP 標頭：埠 443 → 52814', b: '組回資料流' },
            { at: 0.4, cls: 'enc', k: '🔒 TLS 1.3 加密記錄', b: '17 03 03 00 3a | ' + hex(ct2) + ' …' },
            { at: 0.65, cls: 'plain', k: '🔓 解密後：HTTP/2 DATA 框裡的串流事件', b: 'data: {"delta":"天空"}' },
            { at: 0.85, cls: 'plain', k: '🔓 瀏覽器取出文字、排版', b: '「天空」' },
          ];
      const title = v === 'home-out' ? '送出前：prompt 一層一層被包起來' : v === 'server-in' ? '資料中心：一層一層拆開' : '回到家：拆開回覆';
      const key = v + '|' + layers.filter((l) => p >= l.at).length;
      if (key === view) return;
      view = key;
      el.innerHTML = `<p class="pn-k">端點視角</p><h3 class="pn-t">${title}</h3>
        <div class="layers">${layers.map((l) => `<div class="layer ${l.cls} ${p >= l.at ? 'on' : ''}"><span>${esc(l.k)}</span><code>${esc(l.b)}</code></div>`).join('')}</div>
        <p class="note">明文只在兩個端點出現：你的電腦（加密前、解密後）和資料中心的服務端點。中間經過的所有設備，只看得到 IP、TCP 標頭和一串加密資料。IP 位址為文件專用的示例位址。</p>`;
    },
  };
}

// =====================================================================
// 骨幹路由器：入口、決策、出口
// =====================================================================
function routerPanel(api) {
  const el = document.createElement('div');
  el.className = 'pn router';
  const tls = cipher(14, 1234);
  const rows = [
    { net: '0.0.0.0/0', nh: '上游 ISP‑X', ifc: 'et‑0/0/1' },
    { net: '198.51.0.0/16', nh: '海纜登陸站 B', ifc: 'et‑0/0/7' },
    { net: '198.51.100.0/24', nh: '海纜登陸站 A', ifc: 'et‑0/0/3', hit: true },
    { net: '203.0.113.0/24', nh: '都會匯聚路由器', ifc: 'et‑0/0/0' },
  ];
  const wave = (seed, clean) => {
    const r = prng(seed);
    let d = '', x = 0;
    const bits = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0];
    bits.forEach((b, i) => {
      for (let k = 0; k <= 6; k++) {
        const xx = i * 10 + k * (10 / 6);
        const n = clean ? 0 : (r() / 255 - 0.5) * 7;
        const yy = (b ? 8 : 30) + n + (clean ? 0 : 3);
        d += (x++ ? 'L' : 'M') + xx.toFixed(1) + ' ' + yy.toFixed(1);
      }
    });
    return `<svg viewBox="0 0 160 40" class="optw"><path d="${d}"/></svg>`;
  };
  const frame = (side) => {
    const ing = side === 'in';
    return `<div class="frame">
      <div class="fl l2"><b>鏈路層（這一跳專用）</b><span>目的 MAC ${ing ? '02:1a:4b:00:a0:01（R‑A 入口）' : '02:1a:4b:00:c1:10（登陸站 A）'}</span><span>來源 MAC ${ing ? '02:1a:4b:00:5e:07（都會路由器）' : '02:1a:4b:00:a0:03（R‑A 出口）'}</span></div>
      <div class="fl l3"><b>IP 標頭</b><span>來源 203.0.113.25 → 目的 <u>198.51.100.10</u></span><span>TTL <em>${ing ? 58 : 57}</em>・檢查碼 <em>${ing ? '0x3c1f' : '0x3d1f'}</em></span></div>
      <div class="fl l4"><b>TCP 標頭</b><span>埠 52814 → 443</span></div>
      <div class="fl enc"><b>🔒 TLS 加密資料</b><code>${hex(tls)} …</code>${ing ? '' : '<span class="same">與入口完全相同</span>'}</div>
      <div class="fl l2"><b>檢查碼 FCS</b><span>${ing ? '9e 41 07 c2' : '5b 0e 33 a8'}</span></div>
    </div>`;
  };
  el.innerHTML = `<p class="pn-k">停兩次：入口、出口</p><h3 class="pn-t">骨幹路由器 R‑A 怎麼轉送封包</h3>
    <p class="pn-s">本示範：HTTPS（HTTP/2＋TLS 1.3＋TCP＋IPv4）。連線已在開啟聊天頁時建立。</p>
    <div class="rcols">
      <section class="rc in"><h4>① 入口收到的訊號</h4><p class="sig">1310 nm 光訊號（示意）：一路衰減、帶雜訊</p>${wave(5, false)}<p class="sig">光偵測器 → 電 → 位元 → 封包：</p>${frame('in')}</section>
      <section class="rc dec"><h4>② 根據什麼決定下一跳</h4><p>只看 <u>目的 IP 198.51.100.10</u>，在路由表裡找「最長前綴相符」：</p>
        <table class="rt"><thead><tr><th>目的網段</th><th>下一跳</th><th>介面</th></tr></thead><tbody>${rows.map((r, i) => `<tr data-i="${i}"><td>${r.net}</td><td>${r.nh}</td><td>${r.ifc}</td></tr>`).join('')}</tbody></table>
        <ul class="dsteps"><li data-k="0">/0、/16、/24 都符合，選最長的 /24</li><li data-k="1">TTL 58 → 57，重算 IP 檢查碼</li><li data-k="2">查鄰居表，得到登陸站 A 的 MAC 位址</li><li data-k="3">換上新的鏈路層標頭與 FCS</li></ul></section>
      <section class="rc out"><h4>③ 出口重新送出的訊號</h4><p class="sig">1550 nm DWDM 通道（示意）：重新產生、乾淨的訊號</p>${wave(5, true)}<p class="sig">送往海纜登陸站 A：</p>${frame('out')}</section>
    </div>
    <div class="legend"><span class="lg l2">鏈路層：每一跳都換新</span><span class="lg l3">IP 標頭：只改 TTL 與檢查碼</span><span class="lg enc">加密資料：原封不動，路由器看不懂</span></div>
    <p class="note">路由器從頭到尾看不到「天空為什麼是藍色的？」這句話。MAC 與 IP 位址皆為示例。</p>`;
  const secIn = el.querySelector('.rc.in'), secDec = el.querySelector('.rc.dec'), secOut = el.querySelector('.rc.out');
  return {
    el,
    update(c) {
      const p = c.p;
      secIn.classList.toggle('on', p >= 0.3);
      secDec.classList.toggle('on', p >= 0.36);
      secOut.classList.toggle('on', p >= 0.78);
      secIn.classList.toggle('now', p >= 0.3 && p < 0.38);
      secOut.classList.toggle('now', p >= 0.76);
      const scan = clamp((p - 0.38) / 0.16, 0, 1);
      el.querySelectorAll('.rt tr[data-i]').forEach((tr) => {
        const i = +tr.dataset.i;
        tr.classList.toggle('scan', p >= 0.38 && scan * 4 > i && !(scan >= 1 && i === 2));
        tr.classList.toggle('hit', scan >= 1 && i === 2);
      });
      el.querySelectorAll('.dsteps li').forEach((li) => li.classList.toggle('on', p >= 0.55 + +li.dataset.k * 0.05));
    },
  };
}

// =====================================================================
// 分詞
// =====================================================================
function tokensPanel() {
  const el = document.createElement('div');
  el.className = 'pn tokens';
  let last = -1;
  return {
    el,
    update(c) {
      const n = Math.floor(clamp((c.p - 0.12) / 0.38, 0, 1) * PROMPT_TOKENS.length + 0.001);
      const toGpu = c.p >= 0.75;
      const key = n * 2 + (toGpu ? 1 : 0);
      if (key === last) return;
      last = key;
      el.innerHTML = `<p class="pn-k">分詞器</p><h3 class="pn-t">文字 → token → 整數編號</h3>
        <div class="srcq">${esc(PROMPT)}</div>
        <div class="toks">${PROMPT_TOKENS.map((t, i) => `<div class="tok ${i < n ? 'on' : ''}"><b>${t.t}</b><span>#${t.id}</span></div>`).join('')}</div>
        <p class="pn-s">＋ 前面的系統提示與對話設定等 ${CONTEXT_TOKENS - PROMPT_TOKENS.length} 個 token（示意），一共 ${CONTEXT_TOKENS.toLocaleString()} 個 token 送進模型。</p>
        <div class="hbmcopy ${toGpu ? 'on' : ''}">主機記憶體 → PCIe → GPU 0 與 GPU 1 的 HBM：[${PROMPT_TOKENS.map((t) => t.id).join(', ')}]</div>
        <p class="note">⚠ 示例採用「依詞語切分」的示意分詞方式，編號也是虛構的。真實模型多用 BPE 等子詞分詞器：一個中文字可能是 1 個 token，也可能幾個字合成 1 個，或 1 個字拆成好幾個；邊界與數量都依分詞器而異。</p>`;
    },
  };
}

// =====================================================================
// Prefill / Decode 與 KV cache
// =====================================================================
function modelPanel() {
  const el = document.createElement('div');
  el.className = 'pn model';
  return {
    el,
    update(c) {
      const dec = c.step.panelView === 'decode';
      const p = c.p;
      const cols = ['…×1194', ...PROMPT_TOKENS.map((t) => t.t)];
      if (dec) cols.push('天空');
      const layers = ['第 1 層', '第 2 層', '⋮', '第 80 層'];
      const W = 560, cw = 64, x0 = 90, y0 = 40, rh = 54;
      let h = `<svg viewBox="0 0 ${W} ${y0 + layers.length * rh + 70}" class="msv">`;
      cols.forEach((t, j) => { h += `<text x="${x0 + j * cw + cw / 2}" y="${y0 - 14}" text-anchor="middle" class="svs ${dec && j === cols.length - 1 ? 'am' : ''}">${t}</text>`; });
      const prog = dec ? clamp((p - 0.3) / 0.7, 0, 1) : p;
      const lay = prog * layers.length;
      layers.forEach((L, i) => {
        const y = y0 + i * rh;
        h += `<text x="${x0 - 10}" y="${y + 24}" text-anchor="end" class="svs">${L}</text>`;
        cols.forEach((t, j) => {
          const isNew = dec && j === cols.length - 1;
          let st = 'idle';
          if (!dec) st = lay > i + 1 ? 'done' : lay > i ? 'run' : 'idle';
          else st = isNew ? (lay > i + 1 ? 'donea' : lay > i ? 'runa' : 'idle') : 'kv';
          h += `<rect x="${x0 + j * cw + 4}" y="${y}" width="${cw - 8}" height="${rh - 22}" rx="5" class="cell ${st}"/>`;
          // KV cache 小條
          const kvOn = dec ? (!isNew || lay > i + 1) : lay > i + 1;
          h += `<rect x="${x0 + j * cw + 4}" y="${y + rh - 18}" width="${cw - 8}" height="6" rx="2" class="kvbar ${kvOn ? 'on' : ''} ${isNew && kvOn ? 'new' : ''}"/>`;
        });
        if (dec && lay > i && lay < i + 1) {
          const xn = x0 + (cols.length - 1) * cw + cw / 2;
          cols.slice(0, -1).forEach((_, j) => { h += `<path d="M${xn} ${y + 14} Q ${(xn + x0 + j * cw + cw / 2) / 2} ${y - 10} ${x0 + j * cw + cw / 2} ${y + rh - 15}" class="attn"/>`; });
        }
      });
      const yb = y0 + layers.length * rh + 18;
      h += `<rect x="${x0}" y="${yb}" width="14" height="8" class="kvbar on"/><text x="${x0 + 20}" y="${yb + 9}" class="svs">KV cache（存在 HBM）</text>`;
      h += `<rect x="${x0 + 220}" y="${yb - 4}" width="20" height="14" rx="3" class="cell ${dec ? 'runa' : 'run'}"/><text x="${x0 + 246}" y="${yb + 9}" class="svs">正在計算</text>`;
      h += `</svg>`;
      el.innerHTML = `<p class="pn-k">${dec ? 'Decode 階段' : 'Prefill 階段'}</p>
        <h3 class="pn-t">${dec ? '一次一個 token，讀取 KV cache' : '整段輸入一起，一層一層往上算'}</h3>${h}
        <p class="pn-s">${dec
          ? '新 token「天空」只算自己這一欄；每一層都要讀出前面 1,200 個 token 的 K、V（弧線），算完把自己的 K、V 也加進 KV cache。之後每個 token 都這樣重複，示意約 30 毫秒一個。'
          : '1,200 個位置在同一層裡平行計算，正好讓 GPU 上萬個運算單元同時有事做。每一層算完，K、V 存進 HBM 的 KV cache。80 層為示意數字。'}</p>
        <p class="note">${dec ? 'Decode 每步計算量小，但每一步都要把全部權重和 KV cache 從 HBM 讀一遍，所以速度常受限於記憶體頻寬。' : 'Prefill 計算量大但平行度高，時間大約隨輸入長度增加。'}</p>`;
    },
  };
}

// =====================================================================
// 矩陣一格：單 GPU / 雙 GPU
// =====================================================================
const MX = [[2, 3, 1, 4], [1, 0, 2, 1]];
const MW = [[1, 0, 2], [2, 1, 1], [3, 1, 0], [1, 2, 1]]; // 4×3
const SCHED = {
  single: { span: 58, lanes: [{ name: 'GPU 0', seg: [['read', 0, 20, 'k01'], ['comp', 20, 23, 0], ['comp', 23, 26, 1], ['read', 26, 46, 'k23'], ['comp', 46, 49, 2], ['comp', 49, 52, 3], ['write', 52, 58]] }] },
  dual: { span: 50, lanes: [
    { name: 'GPU 0', seg: [['read', 0, 20, 'k01'], ['comp', 20, 23, 0], ['comp', 23, 26, 1], ['wait', 26, 32], ['xchg', 32, 42], ['add', 42, 44], ['write', 44, 50]] },
    { name: 'GPU 1', seg: [['read', 0, 26, 'k23'], ['comp', 26, 29, 2], ['comp', 29, 32, 3], ['xchg', 32, 42], ['add', 42, 44], ['write', 44, 50]] },
  ] },
};
const SEGN = { read: '從 HBM 讀取', comp: '相乘＋累加', wait: '等待對方', xchg: '高速互連交換部分和', add: '相加', write: '寫出結果' };
function matmulPanel(api) {
  const el = document.createElement('div');
  el.className = 'pn matmul';
  const st = { i: 0, j: 0 };
  el.addEventListener('pointerdown', (e) => {
    const cell = e.target.closest('[data-y]');
    if (!cell) return;
    const [i, j] = cell.dataset.y.split(',').map(Number);
    st.i = i; st.j = j;
  });
  return {
    el,
    update(c) {
      const dual = c.step.panelView === 'dual';
      const S = SCHED[dual ? 'dual' : 'single'];
      const t = c.local ?? 0;
      const x = MX[st.i], w = MW.map((r) => r[st.j]);
      const terms = x.map((v, k) => v * w[k]);
      const total = terms.reduce((a, b) => a + b, 0);
      const ps0 = terms[0] + terms[1], ps1 = terms[2] + terms[3];
      // 每條線目前狀態
      const laneState = S.lanes.map((ln) => {
        let acc = 0, cur = null, loaded = [], doneK = [];
        for (const sg of ln.seg) {
          const [kind, a, b, arg] = sg;
          if (t >= b) {
            if (kind === 'comp') { acc += terms[arg]; doneK.push(arg); }
            if (kind === 'read') loaded.push(...(arg === 'k01' ? [0, 1] : [2, 3]));
            if (kind === 'add') acc = total;
          } else if (t >= a) cur = { kind, f: (t - a) / (b - a), arg };
        }
        return { acc, cur, loaded, doneK };
      });
      // 矩陣
      const cellCls = (on) => (on ? 'mc on' : 'mc');
      const matX = `<table class="mtx"><caption>輸入 X（2×4）</caption>${MX.map((r, i) => `<tr>${r.map((v, k) => `<td class="${cellCls(i === st.i)} ${i === st.i && laneState.some((l) => l.loaded.includes(k)) ? 'ld' : ''}">${v}</td>`).join('')}</tr>`).join('')}</table>`;
      const matW = `<table class="mtx"><caption>權重 W（4×3）</caption>${MW.map((r, k) => `<tr>${r.map((v, j) => `<td class="${cellCls(j === st.j)} ${j === st.j && laneState.some((l) => l.loaded.includes(k)) ? 'ld' : ''}">${v}</td>`).join('')}</tr>`).join('')}</table>`;
      const done = t >= (dual ? 44 : 52);
      const matY = `<table class="mtx y"><caption>輸出 Y（點一格）</caption>${[0, 1].map((i) => `<tr>${[0, 1, 2].map((j) => {
        const v = MX[i].reduce((a, xv, k) => a + xv * MW[k][j], 0);
        const sel = i === st.i && j === st.j;
        return `<td data-y="${i},${j}" class="mc pick ${sel ? 'sel' : ''}">${sel ? (done ? v : '?') : v}</td>`;
      }).join('')}</tr>`).join('')}</table>`;
      // 運算單元
      const unit = (ln, li) => {
        const s = laneState[li];
        const ks = dual ? (li === 0 ? [0, 1] : [2, 3]) : [0, 1, 2, 3];
        let now = '';
        if (s.cur) {
          if (s.cur.kind === 'read') now = `讀取 ${s.cur.arg === 'k01' ? 'x₀,x₁,w₀,w₁' : 'x₂,x₃,w₂,w₃'}　<i class="bar"><i style="width:${(s.cur.f * 100).toFixed(0)}%"></i></i>`;
          else if (s.cur.kind === 'comp') { const k = s.cur.arg; now = `${x[k]} × ${w[k]} = ${terms[k]}，累加`; }
          else if (s.cur.kind === 'wait') now = '算完了，等 GPU 1';
          else if (s.cur.kind === 'xchg') now = li === 0 ? `送出 ${ps0}，收到 ${ps1}` : `送出 ${ps1}，收到 ${ps0}`;
          else if (s.cur.kind === 'add') now = `${ps0} + ${ps1} = ${total}`;
          else if (s.cur.kind === 'write') now = `寫出 Y[${st.i}][${st.j}] = ${total}`;
        } else if (t >= S.span - 0.01) now = `完成：Y[${st.i}][${st.j}] = ${total}`;
        const eq = ks.map((k) => `<span class="${s.doneK.includes(k) ? 'on' : ''}">${x[k]}×${w[k]}</span>`).join(' + ');
        const part = dual ? (li === 0 ? ps0 : ps1) : total;
        return `<div class="unit"><h5>${ln.name}${dual ? (li === 0 ? '：負責 k = 0、1' : '：負責 k = 2、3') : '：負責 k = 0～3'}</h5>
          <div class="eq">${eq} ${s.doneK.length === ks.length ? `= <b>${part}</b>` : ''}</div>
          <div class="acc">累加器：<b>${s.acc}</b></div><div class="now">${now || '　'}</div></div>`;
      };
      // 時間條
      const GX0 = 70, GX1 = 560, gx = (v) => GX0 + (v / S.span) * (GX1 - GX0);
      let g = `<svg viewBox="0 0 580 ${30 + S.lanes.length * 34 + 30}" class="gsv">`;
      S.lanes.forEach((ln, li) => {
        const y = 14 + li * 34;
        g += `<text x="${GX0 - 8}" y="${y + 17}" text-anchor="end" class="svs">${ln.name}</text>`;
        for (const [kind, a, b] of ln.seg) g += `<rect x="${gx(a)}" y="${y}" width="${gx(b) - gx(a) - 1}" height="24" rx="3" class="gs ${kind}"><title>${SEGN[kind]}</title></rect>`;
      });
      const yb = 14 + S.lanes.length * 34;
      for (let v = 0; v <= S.span; v += 10) g += `<text x="${gx(v)}" y="${yb + 14}" text-anchor="middle" class="svs">${v}</text>`;
      g += `<text x="${GX1}" y="${yb + 30}" text-anchor="end" class="svs dim">示意時間（奈秒）</text>`;
      g += `<line x1="${gx(clamp(t, 0, S.span))}" y1="6" x2="${gx(clamp(t, 0, S.span))}" y2="${yb + 2}" class="cursor"/>`;
      g += `</svg>`;
      el.innerHTML = `<p class="pn-k">${dual ? '兩張 GPU' : '單張 GPU'}・可心算的小矩陣</p>
        <h3 class="pn-t">Y[${st.i}][${st.j}] = 第 ${st.i} 列 · 第 ${st.j} 欄</h3>
        <div class="mats">${matX}${matW}${matY}</div>
        <div class="units ${dual ? 'two' : ''}">${S.lanes.map((ln, li) => unit(ln, li)).join('')}</div>
        ${dual ? `<div class="xchg ${t >= 32 ? 'on' : ''}">高速互連：GPU 0 的 <b>${ps0}</b> ⇄ GPU 1 的 <b>${ps1}</b> → 兩邊都得到 <b>${ps0} + ${ps1} = ${total}</b></div>` : ''}
        ${g}
        <div class="legend"><span class="lg gs read">讀取</span><span class="lg gs comp">計算</span>${dual ? '<span class="lg gs wait">等待</span><span class="lg gs xchg">交換</span>' : ''}<span class="lg gs write">寫出</span></div>
        <p class="calc">單張 GPU：${terms.join(' + ')} = <b>${total}</b>${dual ? `　｜　兩張 GPU：(${terms[0]} + ${terms[1]}) + (${terms[2]} + ${terms[3]}) = ${ps0} + ${ps1} = <b>${total}</b> ✓ 結果一致` : ''}</p>
        <p class="note">${dual ? '這麼小的矩陣切兩半，省下的計算時間被交換和等待吃掉了；真實模型的矩陣有上千 × 上千，切開後每張 GPU 的計算量大減，交換的代價就相對小。' : '資料要先從 HBM 搬進運算單元旁的暫存器才能算；搬資料常常比算還久。'}</p>`;
    },
  };
}

// =====================================================================
// 輸出層打分數
// =====================================================================
function logitsPanel() {
  const el = document.createElement('div');
  el.className = 'pn logits';
  const cand = [['天空', 38], ['因為', 24], ['這', 11], ['藍色', 7], ['陽光', 5], ['其他約 10 萬個', 15]];
  return {
    el,
    update(c) {
      const p = c.p;
      const show = clamp((p - 0.7) / 0.2, 0, 1);
      const pick = p >= 0.92;
      el.innerHTML = `<p class="pn-k">拉回整個模型</p><h3 class="pn-t">一格 → 一層 → 整個模型 → 第一個 token</h3>
        <ol class="scale">
          <li class="${p > 0 ? 'on' : ''}">剛才：輸出矩陣中的 1 格，4 次乘加</li>
          <li class="${p > 0.15 ? 'on' : ''}">一個矩陣：上千 × 上千格</li>
          <li class="${p > 0.3 ? 'on' : ''}">一層：注意力＋前饋網路，好幾個大矩陣</li>
          <li class="${p > 0.45 ? 'on' : ''}">整個模型：疊幾十層（示意 80 層）</li>
          <li class="${p > 0.6 ? 'on' : ''}">以示意的 700 億參數模型為例：每處理一個 token 約 700 億次乘加</li>
          <li class="${p > 0.7 ? 'on' : ''}">輸出層：替詞表中每個候選 token 打分數，換成機率</li>
        </ol>
        <div class="bars">${cand.map(([t, v], i) => `<div class="br ${pick && i === 0 ? 'pick' : ''}"><span>${t}</span><i><i style="width:${(v * 2.4 * show).toFixed(1)}%"></i></i><b>${show > 0.5 ? v + '%' : ''}</b></div>`).join('')}</div>
        <p class="pn-s">${pick ? '選出第一個回覆 token：<b class="am">「天空」</b>。本示範直接取最高分；實際服務常依機率抽樣，所以同一個問題每次的回答可能不同。' : '機率為示意數字。'}</p>`;
    },
  };
}

// =====================================================================
// token、串流區塊、封包
// =====================================================================
function chunksPanel() {
  const el = document.createElement('div');
  el.className = 'pn chunks';
  return {
    el,
    update(c) {
      const tl = c.tl, p = c.p;
      const T1 = tl.tFirstToken;
      const ch = tl.chunks.slice(0, 4);
      const ntok = ch[ch.length - 1].toks[ch[ch.length - 1].toks.length - 1] + 1;
      const W = 580, tw = W / (ntok + 0.6);
      let h = `<svg viewBox="0 0 ${W} 300" class="csv">`;
      h += `<text x="4" y="16" class="svs dim">token（產生時間：按下 Enter 後）</text><text x="4" y="126" class="svs dim">串流區塊（Server‑Sent Events）</text><text x="4" y="226" class="svs dim">TCP/IP 封包</text>`;
      const tokX = (k) => 10 + k * tw;
      for (let k = 0; k < ntok; k++) {
        h += `<rect x="${tokX(k)}" y="26" width="${tw - 6}" height="40" rx="5" class="tk ${p > 0.05 ? 'on' : ''}"/><text x="${tokX(k) + (tw - 6) / 2}" y="51" text-anchor="middle" class="svs b">${REPLY[k]}</text>`;
        h += `<text x="${tokX(k) + (tw - 6) / 2}" y="82" text-anchor="middle" class="svs dim">${Math.round(tl.tokTimes[k])}</text>`;
      }
      ch.forEach((cc, n) => {
        const a = tokX(cc.toks[0]), b = tokX(cc.toks[cc.toks.length - 1]) + tw - 6;
        const on = p > 0.2 + n * 0.12;
        h += `<rect x="${a}" y="134" width="${b - a}" height="44" rx="6" class="ck ${on ? 'on' : ''}"/><text x="${(a + b) / 2}" y="152" text-anchor="middle" class="svs b">區塊 ${n + 1}</text><text x="${(a + b) / 2}" y="170" text-anchor="middle" class="svs dim">${cc.toks.length > 1 ? cc.toks.length + ' 個 token' : '1 個 token'}</text>`;
        if (on) cc.toks.forEach((k) => (h += `<path d="M${tokX(k) + (tw - 6) / 2} 88 L${(a + b) / 2} 132" class="map"/>`));
        const pa = (a + b) / 2 - 34;
        const on2 = p > 0.3 + n * 0.12;
        h += `<rect x="${pa}" y="236" width="68" height="34" rx="5" class="pk ${on2 ? 'on' : ''}"/><text x="${pa + 34}" y="258" text-anchor="middle" class="svs b">封包 ${n + 1}</text>`;
        if (on2) h += `<path d="M${(a + b) / 2} 180 L${(a + b) / 2} 234" class="map"/>`;
      });
      h += `</svg>`;
      el.innerHTML = `<p class="pn-k">回程打包</p><h3 class="pn-t">token、串流區塊、封包：不一定一對一</h3>${h}
        <div class="sse"><span>區塊 1 的內容（加密前）</span><code>data: {"delta":"天空"}</code></div>
        <ul class="rules">
          <li><b>一對一：</b>第一個 token 一產生（${T1.toFixed(1)} ms）就單獨送出，越早讓你看到越好。</li>
          <li><b>多對一：</b>之後每 ${FLUSH_MS} ms 送一次；這段時間累積的 token（每 ${DECODE_MS} ms 一個）合成同一個區塊。</li>
          <li><b>一對多：</b>如果一個區塊很大（例如一大段程式碼超過約 1,400 位元組），就會被 TCP 拆成好幾個封包。</li>
        </ul>
        <p class="note">送出時機是本示範的假設；不同服務的串流方式不同。</p>`;
    },
  };
}

// =====================================================================
// 分割畫面：資料中心繼續產生 ／ 家中已顯示
// =====================================================================
function splitPanel(api) {
  const el = document.createElement('div');
  el.className = 'pn split';
  el.innerHTML = `<p class="pn-k">回程・分割畫面</p><h3 class="pn-t">兩邊同時在進行</h3>
    <div class="jump"><button data-j="tok"></button><button data-j="show"></button></div>
    <div class="halves"><section class="dc"><h4>資料中心：繼續產生 token</h4><div class="dcl"></div></section><section class="home"><h4>家中螢幕：已收到並顯示</h4><div class="scr"></div></section></div>
    <div class="between"></div>`;
  el.querySelector('[data-j="tok"]').onclick = () => api.jumpSim('tok');
  el.querySelector('[data-j="show"]').onclick = () => api.jumpSim('show');
  let lastKey = '';
  return {
    el,
    update(c) {
      const tl = c.tl, sim = c.sim;
      const nTok = tl.tokTimes.filter((t) => t <= sim + 0.005).length;
      let shown = '';
      for (const ch of tl.chunks) if (sim >= ch.shown - 0.005) shown += ch.text;
      const key = nTok + '|' + shown.length + '|' + tl.mode;
      el.querySelector('[data-j="tok"]').innerHTML = `⏸ 停在「第一個 token 算出來」<b>${tl.tFirstToken.toFixed(1)} ms</b>`;
      el.querySelector('[data-j="show"]').innerHTML = `⏸ 停在「第一段文字顯示出來」<b>${tl.tFirstShown.toFixed(1)} ms</b>`;
      el.querySelector('[data-j="tok"]').classList.toggle('on', Math.abs(sim - tl.tFirstToken) < 0.05);
      el.querySelector('[data-j="show"]').classList.toggle('on', Math.abs(sim - tl.tFirstShown) < 0.05);
      if (key === lastKey) return;
      lastKey = key;
      const lst = REPLY.slice(0, nTok).map((t, k) => `<span class="${k === nTok - 1 ? 'new' : ''}">${t}<i>${Math.round(tl.tokTimes[k])}</i></span>`).join('');
      const computing = nTok > 0 && nTok < REPLY.length ? `<span class="calc">計算第 ${nTok + 1} 個…</span>` : '';
      el.querySelector('.dcl').innerHTML = (nTok ? lst + computing : '<span class="dim">還在 prefill…</span>') + `<p class="cnt">已產生 <b>${nTok}</b> 個 token</p>`;
      el.querySelector('.scr').innerHTML = `<div class="ub">${PROMPT}</div><div class="ai">${shown ? esc(shown) : '<span class="dim">（還沒收到回覆）</span>'}</div><p class="cnt">已顯示 <b>${shown.length}</b> 個字</p>`;
      const rs = tl.stages.filter((s) => s.back);
      el.querySelector('.between').innerHTML = `<h4>「第一個 token 算出」到「第一段文字顯示」之間（共 ${tl.returnLatency.toFixed(1)} ms）還做了：</h4>
        <ol>${rs.map((s) => `<li><span>${s.name}</span><b>${fmtMs(s.dur)}</b></li>`).join('')}</ol>
        <p class="note">這段時間裡，資料中心又產生了約 ${Math.floor(tl.returnLatency / DECODE_MS)} 個 token。</p>`;
    },
  };
}

// =====================================================================
// 總結
// =====================================================================
function summaryPanel(api) {
  const el = document.createElement('div');
  el.className = 'pn summary';
  let lastMode = '';
  return {
    el,
    update(c) {
      if (lastMode === c.tl.mode) return;
      lastMode = c.tl.mode;
      const tl = c.tl, other = c.tlOther;
      const main = tl.stages;
      const longest = main.reduce((a, b) => (b.dur > a.dur ? b : a));
      const total = tl.tFirstShown;
      const catSum = {};
      main.forEach((s) => (catSum[s.cat] = (catSum[s.cat] || 0) + s.dur));
      const mname = tl.mode === 'wifi' ? 'Wi‑Fi' : '有線';
      const oname = tl.mode === 'wifi' ? '有線' : 'Wi‑Fi';
      el.innerHTML = `<p class="pn-k">這次模擬的結果（${mname}）</p>
        <h3 class="pn-t">按下 Enter → 第一段文字出現</h3>
        <div class="bignum">${total.toFixed(1)}<small> ms</small></div>
        <p class="pn-s">約 ${(total / 1000).toFixed(2)} 秒。同樣的流程，本頁教學播放了 ${Math.floor(tl.total / 60)} 分 ${Math.round(tl.total % 60)} 秒。</p>
        <div class="kv big"><span>耗時最長的階段</span><b>${longest.name}・${fmtMs(longest.dur)}（${((longest.dur / total) * 100).toFixed(0)}%）</b></div>
        <div class="kv"><span>改用 ${oname}</span><b>${other.tFirstShown.toFixed(1)} ms（${other.tFirstShown >= total ? '+' : ''}${(other.tFirstShown - total).toFixed(1)} ms）</b></div>
        <div class="catbar">${Object.entries(catSum).map(([k, v]) => `<i style="flex:${v};background:${CATS[k].color}" title="${CATS[k].name} ${fmtMs(v)}"></i>`).join('')}</div>
        <div class="catleg">${Object.entries(catSum).map(([k, v]) => `<span><i style="background:${CATS[k].color}"></i>${CATS[k].name} ${fmtMs(v)}</span>`).join('')}</div>
        <ol class="slist">${main.map((s) => `<li class="${s === longest ? 'max' : ''}"><span style="border-color:${CATS[s.cat].color}">${s.name}</span><i><i style="width:${Math.max(0.4, (s.dur / longest.dur) * 100).toFixed(1)}%;background:${CATS[s.cat].color}"></i></i><b>${fmtMs(s.dur)}</b></li>`).join('')}</ol>
        <p class="note">所有數值都是本頁的假設（見「資料來源與假設」），真實情況依你的網路、距離、伺服器忙碌程度和模型大小而異。之後的文字每約 ${FLUSH_MS} ms 再出現一段，到 ${(tl.tEnd / 1000).toFixed(2)} 秒全部顯示完。</p>
        <div class="jump"><button data-a="mode">改用 ${oname} 再跑一次</button><button data-a="replay">⟲ 重播</button></div>`;
      el.querySelector('[data-a="mode"]').onclick = () => api.switchMode(tl.mode === 'wifi' ? 'wired' : 'wifi', true);
      el.querySelector('[data-a="replay"]').onclick = () => api.replay();
    },
  };
}

export const PANELS = { probe: probePanel, bytes: bytesPanel, router: routerPanel, tokens: tokensPanel, model: modelPanel, matmul: matmulPanel, logits: logitsPanel, chunks: chunksPanel, split: splitPanel, summary: summaryPanel };
