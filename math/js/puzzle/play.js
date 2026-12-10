// 益智挑戰：「動手試試看」互動區。每種題型帶一個 play 設定 { kind, ... }，
// 小朋友可以點一點、拖一拖自己試，不會直接告訴答案。
import { sfx } from '../audio.js';
import { SEG, oneMove, isTrue, matchSvg } from './pzkit.js';

const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const btn = (label, fn, cls = '') => { const b = h('button', `pl-btn ${cls}`, label); b.type = 'button'; b.addEventListener('click', () => { sfx('tap'); fn(); }); return b; };
const rnd = (n) => Math.floor(Math.random() * n);

export function mountPlay(el, cfg) {
  el.innerHTML = '';
  const box = h('div', 'pl-box');
  const stage = h('div', 'pl-stage');
  const extra = h('div', 'pl-extra');
  const msg = h('p', 'pl-msg');
  const bar = h('div', 'pl-bar');
  box.append(stage, extra, msg, bar);
  el.append(box);
  const W = WIDGETS[cfg.kind];
  if (!W) { msg.textContent = ''; return; }
  const ctx = { stage, extra, msg, bar, cfg, say: (t) => (msg.textContent = t) };
  const start = () => { stage.innerHTML = ''; extra.innerHTML = ''; bar.innerHTML = ''; W(ctx); bar.append(btn('↺ 重來', start, 'ghost')); };
  start();
}

// 一排可以點的東西
function chips(ctx, items, onTap, cls = '') {
  const row = h('div', `pl-chips ${cls}`);
  items.forEach((it, i) => { const c = h('button', 'pl-chip', it); c.type = 'button'; c.addEventListener('click', () => onTap(i, c)); row.append(c); });
  ctx.stage.append(row);
  return row;
}

const WIDGETS = {
  // 剪繩子：點兩段之間剪一刀；loop 是圍成一圈的繩子
  rope(ctx) {
    const { len = 10, loop = false, unit = '段' } = ctx.cfg;
    const cut = new Set();
    const svgW = 340;
    const draw = () => {
      const pieces = loop ? Math.max(cut.size, 1) : cut.size + 1;
      if (loop) {
        const R = 70, cx = 170, cy = 85;
        let s = `<svg viewBox="0 0 340 170" class="pl-svg">`;
        for (let i = 0; i < len; i++) {
          const a1 = (i / len) * Math.PI * 2 - Math.PI / 2, a2 = ((i + 1) / len) * Math.PI * 2 - Math.PI / 2;
          s += `<path d="M${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} A${R},${R} 0 0 1 ${cx + R * Math.cos(a2)},${cy + R * Math.sin(a2)}" stroke="#c98b4a" stroke-width="8" fill="none"/>`;
        }
        for (let i = 0; i < len; i++) {
          const a = (i / len) * Math.PI * 2 - Math.PI / 2;
          s += `<g class="pl-cut ${cut.has(i) ? 'on' : ''}" data-i="${i}"><circle cx="${cx + R * Math.cos(a)}" cy="${cy + R * Math.sin(a)}" r="13" fill="${cut.has(i) ? '#e53935' : 'transparent'}" stroke="${cut.has(i) ? '#e53935' : '#bbb'}" stroke-dasharray="3 3"/>${cut.has(i) ? `<text x="${cx + R * Math.cos(a)}" y="${cy + R * Math.sin(a) + 5}" text-anchor="middle" font-size="14">✂</text>` : ''}</g>`;
        }
        ctx.stage.innerHTML = s + '</svg>';
      } else {
        const seg = (svgW - 20) / len;
        let s = `<svg viewBox="0 0 ${svgW} 70" class="pl-svg">`;
        for (let i = 0; i < len; i++) s += `<line x1="${10 + i * seg + (cut.has(i) ? 3 : 0)}" y1="35" x2="${10 + (i + 1) * seg - (cut.has(i + 1) ? 3 : 0)}" y2="35" stroke="#c98b4a" stroke-width="8" stroke-linecap="round"/>`;
        for (let i = 1; i < len; i++) s += `<g class="pl-cut" data-i="${i}"><rect x="${10 + i * seg - 12}" y="10" width="24" height="50" fill="transparent"/><circle cx="${10 + i * seg}" cy="35" r="11" fill="${cut.has(i) ? '#e53935' : 'transparent'}" stroke="${cut.has(i) ? '#e53935' : '#bbb'}" stroke-dasharray="3 3"/>${cut.has(i) ? `<text x="${10 + i * seg}" y="40" text-anchor="middle" font-size="13">✂</text>` : ''}</g>`;
        ctx.stage.innerHTML = s + '</svg>';
      }
      ctx.stage.querySelectorAll('.pl-cut').forEach((g) => g.addEventListener('click', () => { const i = +g.dataset.i; cut.has(i) ? cut.delete(i) : cut.add(i); sfx('tick'); draw(); }));
      ctx.say(cut.size ? `剪了 ${cut.size} 刀，變成 ${pieces} ${unit}。` : `點虛線圈圈的地方剪一刀。${loop ? '（這條繩子是圍成一圈的）' : ''}`);
    };
    draw();
  },

  // 一條路上種樹／插旗子：點刻度放東西
  dots(ctx) {
    const { n = 6, emoji = '🌳', loop = false, gapLabel = '' } = ctx.cfg;
    const on = new Set();
    const draw = () => {
      ctx.stage.innerHTML = '';
      const row = h('div', `pl-dots ${loop ? 'loop' : ''}`);
      const pts = loop ? n : n + 1;
      for (let i = 0; i < pts; i++) {
        const d = h('button', `pl-dot ${on.has(i) ? 'on' : ''}`, on.has(i) ? emoji : '·');
        d.type = 'button';
        d.addEventListener('click', () => { on.has(i) ? on.delete(i) : on.add(i); sfx('tick'); draw(); });
        row.append(d);
        if (i < pts - 1 || loop) row.append(h('span', 'pl-gap', gapLabel));
      }
      ctx.stage.append(row);
      ctx.say(`放了 ${on.size} 個${emoji}。${loop ? '這是一圈，最後一格接回第一格。' : `一共有 ${n} 個間隔。`}`);
    };
    draw();
  },

  // 敲鐘：每敲一下，看看中間有幾個間隔
  bell(ctx) {
    const { gap = 2 } = ctx.cfg;
    let k = 0;
    const draw = () => {
      ctx.stage.innerHTML = `<div class="pl-bells">${Array.from({ length: k }, (_, i) => `${i ? `<span class="pl-gap">${gap} 秒</span>` : ''}<span class="pl-bell">🔔</span>`).join('')}</div>`;
      ctx.say(k ? `敲了 ${k} 下，中間有 ${Math.max(k - 1, 0)} 個間隔，一共 ${Math.max(k - 1, 0) * gap} 秒。` : '按「敲一下」。');
    };
    ctx.bar.append(btn('🔔 敲一下', () => { if (k < 12) k++; sfx('ding'); draw(); }), btn('少一下', () => { if (k) k--; draw(); }, 'ghost'));
    draw();
  },

  // 對折紙或繩子
  fold(ctx) {
    const { mode = 'paper', max = 3 } = ctx.cfg;
    let f = 0, cut = false, open = false;
    const draw = () => {
      const parts = 2 ** f;
      if (mode === 'paper') {
        if (open) {
          const cols = 2 ** Math.ceil(f / 2), rows = 2 ** Math.floor(f / 2);
          ctx.stage.innerHTML = `<div class="pl-paper" style="grid-template-columns:repeat(${cols},1fr)">${'<i></i>'.repeat(cols * rows)}</div>`;
          ctx.say(`打開來，折痕把紙分成 ${parts} 格。`);
        } else {
          ctx.stage.innerHTML = `<div class="pl-folded" style="width:${Math.max(160 / 2 ** Math.ceil(f / 2), 30)}px;height:${Math.max(110 / 2 ** Math.floor(f / 2), 24)}px"></div>`;
          ctx.say(f ? `對折了 ${f} 次（紙疊了 ${parts} 層）。按「打開」看看。` : '按「對折」把紙折起來。');
        }
      } else {
        // 繩子：對折 f 次後從中間剪一刀
        const lines = 2 ** f;
        let s = `<svg viewBox="0 0 300 ${30 + lines * 14}" class="pl-svg">`;
        for (let i = 0; i < lines; i++) {
          const y = 20 + i * 14;
          if (cut) s += `<line x1="30" y1="${y}" x2="140" y2="${y}" stroke="#c98b4a" stroke-width="6"/><line x1="160" y1="${y}" x2="270" y2="${y}" stroke="#c98b4a" stroke-width="6"/>`;
          else s += `<line x1="30" y1="${y}" x2="270" y2="${y}" stroke="#c98b4a" stroke-width="6"/>`;
          if (i < lines - 1) s += `<path d="M${i % 2 ? 30 : 270},${y} q${i % 2 ? -14 : 14},7 0,14" stroke="#c98b4a" stroke-width="6" fill="none"/>`;
        }
        if (cut) s += `<text x="150" y="${24 + lines * 7}" text-anchor="middle" font-size="18">✂</text>`;
        ctx.stage.innerHTML = s + '</svg>';
        ctx.say(cut ? `從中間剪一刀，剪斷了 ${lines} 條，打開來一共變成 ${lines + 1} 段。` : f ? `對折了 ${f} 次，現在有 ${lines} 股繩子疊在一起。` : '按「對折」，再按「從中間剪」。');
      }
    };
    ctx.bar.append(btn('📄 對折', () => { if (f < max && !cut) { f++; open = false; } draw(); }));
    if (mode === 'paper') ctx.bar.append(btn('👐 打開', () => { open = true; draw(); }));
    else ctx.bar.append(btn('✂ 從中間剪', () => { cut = true; sfx('tick'); draw(); }));
    draw();
  },

  // 方形紙：橫剪、直剪
  cutgrid(ctx) {
    let r = 0, c = 0;
    const draw = () => {
      ctx.stage.innerHTML = `<div class="pl-paper" style="grid-template-columns:repeat(${c + 1},1fr)">${'<i></i>'.repeat((r + 1) * (c + 1))}</div>`;
      ctx.say(`橫的剪了 ${r} 刀、直的剪了 ${c} 刀，一共 ${(r + 1) * (c + 1)} 張。`);
    };
    ctx.bar.append(btn('➖ 橫剪一刀', () => { if (r < 5) r++; draw(); }), btn('│ 直剪一刀', () => { if (c < 5) c++; draw(); }));
    draw();
  },

  // 點一點、數一數（可以點來做記號）
  tap(ctx) {
    const { items, note = '點一下可以做記號。' } = ctx.cfg;
    const on = new Set();
    chips(ctx, items, (i, c) => { on.has(i) ? on.delete(i) : on.add(i); c.classList.toggle('on'); sfx('tick'); ctx.say(`做了 ${on.size} 個記號。`); });
    ctx.say(note);
  },

  // 握手、連線：點兩個點畫一條線
  connect(ctx) {
    const { names } = ctx.cfg, n = names.length, R = 80, cx = 170, cy = 105;
    const pos = names.map((_, i) => [cx + R * Math.cos((i / n) * 2 * Math.PI - Math.PI / 2), cy + R * Math.sin((i / n) * 2 * Math.PI - Math.PI / 2)]);
    const lines = new Set();
    let sel = -1;
    const draw = () => {
      let s = `<svg viewBox="0 0 340 210" class="pl-svg">`;
      for (const k of lines) { const [a, b] = k.split('-').map(Number); s += `<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}" stroke="#7e57c2" stroke-width="3"/>`; }
      pos.forEach(([x, y], i) => { s += `<g class="pl-node" data-i="${i}"><circle cx="${x}" cy="${y}" r="20" fill="${sel === i ? '#ffca28' : '#fff'}" stroke="#7e57c2" stroke-width="3"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="13">${names[i].slice(0, 2)}</text></g>`; });
      ctx.stage.innerHTML = s + '</svg>';
      ctx.stage.querySelectorAll('.pl-node').forEach((g) => g.addEventListener('click', () => {
        const i = +g.dataset.i;
        if (sel < 0) sel = i;
        else if (sel === i) sel = -1;
        else { const k = [Math.min(sel, i), Math.max(sel, i)].join('-'); lines.has(k) ? lines.delete(k) : lines.add(k); sel = -1; sfx('tick'); }
        draw();
      }));
      ctx.say(`先點一個人，再點另一個人，就握一次手。已經握了 ${lines.size} 次。`);
    };
    draw();
  },

  // 排順序：點名字，再點位置
  slots(ctx) {
    const { slots, chips: names } = ctx.cfg;
    const put = Array(slots.length).fill(null);
    let pick = null;
    const draw = () => {
      ctx.stage.innerHTML = '';
      const row = h('div', 'pl-slots');
      slots.forEach((lab, i) => {
        const s = h('button', `pl-slot ${put[i] !== null ? 'full' : ''}`, `<small>${lab}</small><b>${put[i] !== null ? names[put[i]] : '？'}</b>`);
        s.type = 'button';
        s.addEventListener('click', () => {
          if (pick !== null) { const old = put.indexOf(pick); if (old >= 0) put[old] = null; put[i] = pick; pick = null; sfx('tick'); }
          else if (put[i] !== null) put[i] = null;
          draw();
        });
        row.append(s);
      });
      ctx.stage.append(row);
      const left = names.map((_, i) => i).filter((i) => !put.includes(i));
      const cr = h('div', 'pl-chips');
      left.forEach((i) => { const c = h('button', `pl-chip ${pick === i ? 'on' : ''}`, names[i]); c.type = 'button'; c.addEventListener('click', () => { pick = pick === i ? null : i; draw(); }); cr.append(c); });
      ctx.stage.append(cr);
      ctx.say(left.length ? '先點名字，再點要放的位置。' : '都排好了！對照題目的線索檢查看看。');
    };
    draw();
  },

  // 推理表格：點格子在 空白 → ✗ → ✓ 之間切換
  grid(ctx) {
    const { rows, cols } = ctx.cfg;
    const st = rows.map(() => cols.map(() => 0));
    const mk = ['', '✗', '✓'];
    const t = h('table', 'pl-grid');
    t.innerHTML = `<tr><th></th>${cols.map((c) => `<th>${c}</th>`).join('')}</tr>` + rows.map((r, i) => `<tr><th>${r}</th>${cols.map((_, j) => `<td data-i="${i}" data-j="${j}"></td>`).join('')}</tr>`).join('');
    t.querySelectorAll('td').forEach((td) => td.addEventListener('click', () => {
      const i = +td.dataset.i, j = +td.dataset.j;
      st[i][j] = (st[i][j] + 1) % 3;
      td.textContent = mk[st[i][j]];
      td.className = ['', 'no', 'yes'][st[i][j]];
      sfx('tick');
    }));
    ctx.stage.append(t);
    ctx.say('點格子：一下是 ✗（不是），兩下是 ✓（是）。每一行、每一列只會有一個 ✓。');
  },

  // 假設看看：選一個人，看每句話是真是假
  suppose(ctx) {
    const { names, stmts, ask = '假設是誰？' } = ctx.cfg;
    const out = h('div', 'pl-stmts');
    chips(ctx, names, (i, c) => {
      ctx.stage.querySelectorAll('.pl-chip').forEach((x) => x.classList.remove('on'));
      c.classList.add('on');
      const res = stmts.map((s) => s.f(i));
      out.innerHTML = stmts.map((s, k) => `<p>${s.who}：${s.text} → <b class="${res[k] ? 'yes' : 'no'}">${res[k] ? '真話' : '假話'}</b></p>`).join('');
      ctx.say(`假設是${names[i]}：真話 ${res.filter(Boolean).length} 句、假話 ${res.filter((x) => !x).length} 句。`);
    });
    ctx.stage.append(out);
    ctx.say(ask);
  },

  // 數線：點數字劃掉
  cross(ctx) {
    const { from, to } = ctx.cfg;
    const off = new Set();
    const nums = Array.from({ length: to - from + 1 }, (_, i) => from + i);
    chips(ctx, nums.map(String), (i, c) => { off.has(i) ? off.delete(i) : off.add(i); c.classList.toggle('off'); sfx('tick'); ctx.say(`還剩 ${nums.length - off.size} 個數：${nums.filter((_, k) => !off.has(k)).join('、')}`); }, 'nums');
    ctx.say('不符合線索的數，點一下把它劃掉。');
  },

  // 換換看：1 個 A 換 k 個 B
  exchange(ctx) {
    const { start, rules } = ctx.cfg; // rules: [[from, k, to], ...]
    let bag = [start];
    const draw = () => {
      ctx.stage.innerHTML = `<div class="pl-bag">${bag.join('')}</div>`;
      const cnt = {};
      bag.forEach((x) => (cnt[x] = (cnt[x] || 0) + 1));
      ctx.say(Object.entries(cnt).map(([k, v]) => `${k} × ${v}`).join('　'));
    };
    rules.forEach(([a, k, b]) => ctx.bar.append(btn(`把一個 ${a} 換成 ${k} 個 ${b}`, () => { const i = bag.indexOf(a); if (i < 0) return; bag.splice(i, 1, ...Array(k).fill(b)); sfx('ding'); draw(); })));
    draw();
  },

  // 摸東西：從袋子裡摸（隨機）
  bag(ctx) {
    const { colors, unit = '隻' } = ctx.cfg;
    let got = [];
    const draw = () => {
      ctx.stage.innerHTML = `<div class="pl-bag">${got.join(' ') || '👜'}</div>`;
      const cnt = {};
      got.forEach((x) => (cnt[x] = (cnt[x] || 0) + 1));
      const pair = Object.values(cnt).some((v) => v >= 2);
      ctx.say(got.length ? `摸了 ${got.length} ${unit}。${pair ? '已經有兩隻同色了！' : '還沒有同色的。'}多試幾次，看看「最倒楣」要摸幾${unit}？` : '按「摸一個」。');
    };
    ctx.bar.append(btn('🤚 摸一個', () => { got.push(colors[rnd(colors.length)]); sfx('tick'); draw(); }));
    draw();
  },

  // 時鐘：往前、往後撥
  clock(ctx) {
    let { h: hh = 3, m = 0 } = ctx.cfg;
    const draw = () => {
      const ha = ((hh % 12) + m / 60) * 30, ma = m * 6;
      ctx.stage.innerHTML = `<svg viewBox="0 0 160 160" class="pl-svg pl-clock"><circle cx="80" cy="80" r="70" fill="#fff" stroke="#5e35b1" stroke-width="4"/>${Array.from({ length: 12 }, (_, i) => `<text x="${80 + 56 * Math.sin(((i + 1) * Math.PI) / 6)}" y="${86 - 56 * Math.cos(((i + 1) * Math.PI) / 6)}" text-anchor="middle" font-size="14">${i + 1}</text>`).join('')}<line x1="80" y1="80" x2="${80 + 34 * Math.sin((ha * Math.PI) / 180)}" y2="${80 - 34 * Math.cos((ha * Math.PI) / 180)}" stroke="#333" stroke-width="6" stroke-linecap="round"/><line x1="80" y1="80" x2="${80 + 52 * Math.sin((ma * Math.PI) / 180)}" y2="${80 - 52 * Math.cos((ma * Math.PI) / 180)}" stroke="#e53935" stroke-width="3" stroke-linecap="round"/><circle cx="80" cy="80" r="4"/></svg>`;
      ctx.say(`現在是 ${hh % 12 || 12} 點${m ? ` ${m} 分` : ''}。`);
    };
    ctx.bar.append(btn('⏩ 過 1 小時', () => { hh = (hh + 1) % 24; draw(); }), btn('⏪ 退 1 小時', () => { hh = (hh + 23) % 24; draw(); }, 'ghost'));
    if (ctx.cfg.mirror) ctx.bar.append(btn('🪞 照鏡子', () => { hh = (12 - (hh % 12)) % 12 || 12; draw(); }));
    draw();
  },

  // 一週七天：往後數
  week(ctx) {
    const W = ['日', '一', '二', '三', '四', '五', '六'];
    let d = ctx.cfg.start ?? 0, k = 0;
    const draw = () => {
      ctx.stage.innerHTML = `<div class="pl-week">${W.map((w, i) => `<span class="${i === d ? 'on' : ''}">${w}</span>`).join('')}</div>`;
      ctx.say(k === 0 ? `今天是星期${W[d]}。` : `${k > 0 ? `往後 ${k}` : `往前 ${-k}`} 天，是星期${W[d]}。`);
    };
    ctx.bar.append(btn('⏪ 前一天', () => { d = (d + 6) % 7; k--; draw(); }, 'ghost'), btn('後一天 ⏩', () => { d = (d + 1) % 7; k++; draw(); }));
    draw();
  },

  // 年齡：兩人一起長大
  age(ctx) {
    const { names, ages } = ctx.cfg;
    let y = 0;
    const draw = () => {
      ctx.stage.innerHTML = `<div class="pl-ages">${names.map((n, i) => `<div><b>${n}</b><span style="width:${(ages[i] + y) * 9}px"></span><em>${ages[i] + y} 歲</em></div>`).join('')}</div>`;
      ctx.say(`${y ? `過了 ${y} 年。` : '現在。'}兩人相差 ${Math.abs(ages[0] - ages[1])} 歲。`);
    };
    ctx.bar.append(btn('🎂 過一年', () => { if (y < 15) y++; draw(); }));
    draw();
  },

  // 樓梯／樓層：一層一層往上爬
  floors(ctx) {
    const { top = 6, steps = 0 } = ctx.cfg;
    let f = 1;
    const draw = () => {
      ctx.stage.innerHTML = `<div class="pl-floors">${Array.from({ length: top }, (_, i) => top - i).map((k) => `<div class="${k === f ? 'on' : ''}">${k} 樓 ${k === f ? '🐶' : ''}</div>`).join('')}</div>`;
      ctx.say(`在 ${f} 樓。從 1 樓上來，爬了 ${f - 1} 層樓梯${steps ? `，一共 ${(f - 1) * steps} 階` : ''}。`);
    };
    ctx.bar.append(btn('⬆ 上一層', () => { if (f < top) f++; draw(); }), btn('⬇ 下一層', () => { if (f > 1) f--; draw(); }, 'ghost'));
    draw();
  },

  // 蝸牛爬井
  climb(ctx) {
    const { depth, up, down, who = '🐌' } = ctx.cfg;
    let pos = 0, day = 1, night = false, out = false;
    const draw = () => {
      const H = 180, y = H - (pos / depth) * (H - 20);
      ctx.stage.innerHTML = `<svg viewBox="0 0 200 200" class="pl-svg"><rect x="60" y="10" width="80" height="180" fill="#e3f2fd" stroke="#5d4037" stroke-width="4"/>${Array.from({ length: depth + 1 }, (_, i) => `<text x="150" y="${H - (i / depth) * (H - 20) + 4}" font-size="9" fill="#888">${i}</text>`).join('')}<text x="100" y="${Math.max(y, 20)}" text-anchor="middle" font-size="22">${who}</text></svg>`;
      ctx.say(out ? `第 ${day} 天白天爬出井口了！` : `第 ${day} 天${night ? '晚上' : '早上'}，在 ${pos} 公尺的地方（井深 ${depth} 公尺）。`);
    };
    const b1 = btn('☀ 白天往上爬', () => { if (out || night) return; pos = Math.min(depth, pos + up); if (pos >= depth) out = true; else night = true; sfx('tick'); draw(); });
    const b2 = btn('🌙 晚上滑下來', () => { if (out || !night) return; pos = Math.max(0, pos - down); night = false; day++; draw(); });
    ctx.bar.append(b1, b2);
    draw();
  },

  // 分組坐車／坐船：點「下一台」把人放進去
  group(ctx) {
    const { n, cap, emoji = '🐶', box = '🚗' } = ctx.cfg;
    let left = n, cars = [];
    const draw = () => {
      ctx.stage.innerHTML = `<div class="pl-wait">${emoji.repeat(left) || '（都上車了）'}</div><div class="pl-cars">${cars.map((k) => `<span>${box}<small>${emoji.repeat(k)}</small></span>`).join('')}</div>`;
      ctx.say(`用了 ${cars.length} ${box === '🚗' ? '台車' : '趟'}，還有 ${left} 個沒坐到。每${box === '🚗' ? '台' : '趟'}最多 ${cap} 個。`);
    };
    ctx.bar.append(btn(`${box} 坐滿一${box === '🚗' ? '台' : '趟'}`, () => { if (!left) return; const k = Math.min(cap, left); left -= k; cars.push(k); sfx('tick'); draw(); }));
    draw();
  },

  // 過河：點東西上船，按開船
  river(ctx) {
    const { items, cap, bad = [], rowers } = ctx.cfg; // items: 名稱；rowers: 會划船的 index
    const side = items.map(() => 0);
    let boat = 0, load = [], trips = 0, over = '';
    const canRow = (arr) => arr.some((i) => (rowers ? rowers.includes(i) : true));
    const check = () => {
      for (const s of [0, 1]) {
        const here = items.map((_, i) => i).filter((i) => side[i] === s && !load.includes(i));
        if (here.some((i) => rowers?.includes(i))) continue;
        for (const [a, b, what] of bad) if (here.includes(a) && here.includes(b)) return `糟糕！${items[a]}和${items[b]}單獨在一起，${what}`;
      }
      return '';
    };
    const draw = () => {
      ctx.stage.innerHTML = '';
      const wrap = h('div', 'pl-river');
      const bank = (s) => {
        const b = h('div', 'pl-bank');
        items.forEach((it, i) => {
          if (side[i] !== s || load.includes(i)) return;
          const c = h('button', 'pl-chip', it); c.type = 'button';
          c.addEventListener('click', () => { if (over || boat !== s) return; if (load.length >= cap) return ctx.say(`船最多只能坐 ${cap} 個。`); load.push(i); sfx('tick'); draw(); });
          b.append(c);
        });
        return b;
      };
      const water = h('div', 'pl-water');
      const bt = h('div', `pl-boat ${boat ? 'right' : ''}`);
      load.forEach((i) => { const c = h('button', 'pl-chip on', items[i]); c.type = 'button'; c.addEventListener('click', () => { if (over) return; load = load.filter((x) => x !== i); draw(); }); bt.append(c); });
      if (!load.length) bt.append(h('span', '', '⛵'));
      water.append(bt);
      wrap.append(bank(0), water, bank(1));
      ctx.stage.append(wrap);
      const done = side.every((s) => s === 1) && !load.length;
      ctx.say(over || (done ? `全部過河了！一共划了 ${trips} 趟。` : `已經划了 ${trips} 趟。點${boat ? '右' : '左'}岸的人或東西上船，再按「開船」。`));
    };
    ctx.bar.append(btn('⛵ 開船', () => {
      if (over) return;
      if (!load.length || !canRow(load)) return ctx.say(rowers ? `要有會划船的${rowers.map((i) => items[i]).join('或')}在船上才能開船。` : '船上要有人才能開船。');
      boat = 1 - boat;
      load.forEach((i) => (side[i] = boat));
      trips++;
      load = [];
      over = check();
      sfx(over ? 'oops' : 'ding');
      draw();
    }));
    draw();
  },

  // 平底鍋：一次只能煎幾片，每面 1 分鐘
  pan(ctx) {
    const { n, cap } = ctx.cfg;
    const done = Array(n).fill(0); // 每片煎好幾面
    let inPan = [], t = 0;
    const draw = () => {
      ctx.stage.innerHTML = '';
      const row = h('div', 'pl-chips');
      done.forEach((d, i) => {
        const c = h('button', `pl-chip ${inPan.includes(i) ? 'on' : ''} ${d >= 2 ? 'off' : ''}`, `🥞${i + 1}<small>${'●'.repeat(d)}${'○'.repeat(2 - d)}</small>`);
        c.type = 'button';
        c.addEventListener('click', () => {
          if (d >= 2) return;
          if (inPan.includes(i)) inPan = inPan.filter((x) => x !== i);
          else if (inPan.length < cap) inPan.push(i);
          else return ctx.say(`鍋子一次只能放 ${cap} 片。`);
          draw();
        });
        row.append(c);
      });
      ctx.stage.append(h('div', 'pl-pan', `🍳 鍋子裡：${inPan.map((i) => `🥞${i + 1}`).join(' ') || '空的'}`), row);
      const all = done.every((d) => d >= 2);
      ctx.say(all ? `全部煎好了！用了 ${t} 分鐘。` : `過了 ${t} 分鐘。每片要煎兩面（● 是煎好的面），一面 1 分鐘。`);
    };
    ctx.bar.append(btn('⏱ 煎 1 分鐘', () => { if (!inPan.length) return ctx.say('先把餅放進鍋子。'); inPan.forEach((i) => done[i]++); inPan = []; t++; sfx('ding'); draw(); }));
    draw();
  },

  // 同時做事：把可以一起做的事打勾
  plan(ctx) {
    const { main, side, after = [] } = ctx.cfg; // main: [name, t]
    const par = side.map(() => false);
    const draw = () => {
      ctx.stage.innerHTML = '';
      const list = h('div', 'pl-plan');
      list.append(h('p', '', `🔥 ${main[0]}：${main[1]} 分鐘（一定要等）`));
      side.forEach(([n, t], i) => {
        const r = h('label', 'pl-check', `<input type="checkbox" ${par[i] ? 'checked' : ''}> ${n}：${t} 分鐘　<small>${par[i] ? '跟「' + main[0] + '」同時做' : '另外做'}</small>`);
        r.querySelector('input').addEventListener('change', (e) => { par[i] = e.target.checked; sfx('tick'); draw(); });
        list.append(r);
      });
      after.forEach(([n, t]) => list.append(h('p', '', `➡ ${n}：${t} 分鐘（要等前面都好了才能做）`)));
      ctx.stage.append(list);
      const sideT = side.reduce((a, [, t], i) => a + (par[i] ? t : 0), 0);
      const total = Math.max(main[1], sideT) + side.reduce((a, [, t], i) => a + (par[i] ? 0 : t), 0) + after.reduce((a, [, t]) => a + t, 0);
      ctx.say(`照這樣安排，一共要 ${total} 分鐘。勾選「同時做」試試看。`);
    };
    draw();
  },

  // 拿石頭遊戲：跟電腦比賽
  nim(ctx) {
    const { n, k, lastWins = true, emoji = '🪨' } = ctx.cfg;
    let left = n, over = false;
    const draw = (note = '') => {
      ctx.stage.innerHTML = `<div class="pl-bag">${emoji.repeat(left) || '（沒有了）'}</div>`;
      ctx.say(note || `還剩 ${left} 個。輪到你拿，一次可以拿 1～${k} 個。`);
    };
    const pc = () => {
      const m = k + 1;
      let take = lastWins ? left % m : (left - 1) % m;
      if (!take) take = 1 + rnd(Math.min(k, left));
      take = Math.min(take, left);
      left -= take;
      return take;
    };
    const end = (who) => { over = true; const win = lastWins ? who === 'you' : who !== 'you'; sfx(win ? 'yay' : 'oops'); draw(win ? '你贏了！🎉 想想看是怎麼贏的？' : '電腦贏了！再想想第一步要拿幾個？'); };
    for (let t = 1; t <= k; t++) ctx.bar.append(btn(`拿 ${t} 個`, () => {
      if (over || t > left) return;
      left -= t;
      if (!left) return end('you');
      const c = pc();
      if (!left) return end('pc');
      draw(`你拿 ${t} 個，電腦拿 ${c} 個。還剩 ${left} 個。`);
    }));
    draw();
  },

  // 火柴棒算式：點一根拿起來，再點空位放下
  matcheq(ctx) {
    let eq = ctx.cfg.eq, moved = false;
    const draw = () => {
      ctx.stage.innerHTML = `<div class="pl-matchwrap">${matchSvg(eq)}</div>`;
      const ok = isTrue(eq);
      ctx.say(moved ? (ok ? `${eq.replace(/=/, ' = ')}，算式成立了！🎉` : `${eq.replace(/=/, ' = ')}，還不對喔。按「↺ 重來」再試。`) : '從下面的選擇裡，挑一個「移動一根」就能變成的算式，按下去看看。');
    };
    const opts = oneMove(ctx.cfg.eq).filter((x) => /^\d+[+−]\d+=\d+$/.test(x));
    const pick = h('div', 'pl-chips');
    opts.slice(0, 40).forEach((o) => { const c = h('button', 'pl-chip small', o.replace('=', ' = ')); c.type = 'button'; c.addEventListener('click', () => { eq = o; moved = true; sfx(isTrue(o) ? 'yay' : 'tick'); draw(); }); pick.append(c); });
    ctx.extra.append(h('p', 'pl-note', '移動一根火柴可以變成這些算式：'), pick);
    draw();
  },

  // 火柴排一排：加一格、少一格
  matchrow(ctx) {
    const { shape = 'square' } = ctx.cfg;
    let n = 1;
    const sticks = (k) => (shape === 'square' ? 3 * k + 1 : shape === 'tri' ? 2 * k + 1 : 5 * k + 1);
    const draw = () => {
      const S = 26;
      let s = '', w = 0;
      const L = (x1, y1, x2, y2) => (s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#f4c27a" stroke-width="5" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="3" fill="#c2410c"/>`);
      for (let i = 0; i < n; i++) {
        const x = 8 + i * S;
        if (shape === 'square') { L(x, 10, x + S, 10); L(x, 10 + S, x + S, 10 + S); if (!i) L(x, 10, x, 10 + S); L(x + S, 10, x + S, 10 + S); }
        else if (shape === 'tri') { const X = 8 + i * (S / 2); if (i % 2 === 0) { if (!i) L(X, 10 + S, X + S / 2, 10); L(X + S / 2, 10, X + S, 10 + S); L(X, 10 + S, X + S, 10 + S); } else L(X, 10, X + S, 10); }
        else { L(x, 24, x + S, 24); L(x, 24 + S, x + S, 24 + S); if (!i) L(x, 24, x, 24 + S); L(x + S, 24, x + S, 24 + S); L(x, 24, x + S / 2, 6); L(x + S / 2, 6, x + S, 24); }
        w = x + S + 10;
      }
      ctx.stage.innerHTML = `<svg viewBox="0 0 ${Math.max(w, 120)} 60" class="pl-svg" style="max-width:${Math.max(w, 120) * 1.6}px">${s}</svg>`;
      ctx.say(`${n} ${shape === 'house' ? '間房子' : shape === 'tri' ? '個三角形' : '個正方形'}，用了 ${sticks(n)} 根火柴。`);
    };
    ctx.bar.append(btn('➕ 多一個', () => { if (n < 12) n++; sfx('tick'); draw(); }), btn('➖ 少一個', () => { if (n > 1) n--; draw(); }, 'ghost'));
    draw();
  },

  // 火柴方格網
  matchgrid(ctx) {
    let r = 1, c = 1;
    const draw = () => {
      const S = 28;
      let s = '';
      const L = (x1, y1, x2, y2) => (s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#f4c27a" stroke-width="5" stroke-linecap="round"/>`);
      for (let i = 0; i <= r; i++) for (let j = 0; j < c; j++) L(8 + j * S, 8 + i * S, 8 + (j + 1) * S, 8 + i * S);
      for (let i = 0; i < r; i++) for (let j = 0; j <= c; j++) L(8 + j * S, 8 + i * S, 8 + j * S, 8 + (i + 1) * S);
      ctx.stage.innerHTML = `<svg viewBox="0 0 ${16 + c * S} ${16 + r * S}" class="pl-svg" style="max-width:${(16 + c * S) * 1.6}px">${s}</svg>`;
      ctx.say(`${r} × ${c} 的方格，用了 ${(r + 1) * c + (c + 1) * r} 根火柴。`);
    };
    ctx.bar.append(btn('➕ 多一行', () => { if (r < 5) r++; draw(); }), btn('➕ 多一列', () => { if (c < 6) c++; draw(); }), btn('➖ 變小', () => { r = Math.max(1, r - 1); c = Math.max(1, c - 1); draw(); }, 'ghost'));
    draw();
  },

  // 火柴數字：點數字，看用幾根
  matchdigits(ctx) {
    let s = '';
    const draw = () => {
      ctx.stage.innerHTML = s ? `<div class="pl-matchwrap">${matchSvg(s)}</div>` : '<p class="pl-note">點下面的數字排排看</p>';
      ctx.say(s ? `「${s}」一共用了 ${[...s].reduce((a, d) => a + SEG[+d].length, 0)} 根火柴。` : '');
    };
    const pad = h('div', 'pl-chips nums');
    for (let d = 0; d <= 9; d++) { const c = h('button', 'pl-chip', String(d)); c.type = 'button'; c.addEventListener('click', () => { if (s.length < 6) s += d; sfx('tick'); draw(); }); pad.append(c); }
    ctx.extra.append(pad);
    ctx.bar.append(btn('⌫ 刪一個', () => { s = s.slice(0, -1); draw(); }, 'ghost'));
    draw();
  },

  // 骰子：翻轉看看對面
  dice(ctx) {
    const F = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    let top = ctx.cfg.top ?? 1;
    const draw = () => {
      ctx.stage.innerHTML = `<div class="pl-dice"><div><small>上面</small><b>${F[top - 1]}</b>${top}</div><div><small>下面（對面）</small><b>${F[6 - top]}</b>${7 - top}</div></div>`;
      ctx.say(`上面 ${top} 點，下面 ${7 - top} 點，加起來 7。`);
    };
    ctx.bar.append(btn('🎲 翻一面', () => { top = (top % 6) + 1; sfx('tick'); draw(); }));
    draw();
  },

  // 天平：放上東西比重
  balance(ctx) {
    const { items } = ctx.cfg; // [{n:名, w:重}]
    let L = null, R = null;
    const fig = h('div');
    ctx.stage.append(fig);
    const draw = () => {
      const tilt = L === null || R === null ? 0 : Math.sign(items[L].w - items[R].w) * 10;
      fig.innerHTML = `<svg viewBox="0 0 240 110" class="pl-svg"><polygon points="110,100 130,100 120,60" fill="#8d6e63"/><g transform="rotate(${-tilt} 120 60)"><line x1="30" y1="60" x2="210" y2="60" stroke="#5d4037" stroke-width="5"/><text x="40" y="50" font-size="13">${L === null ? '左' : items[L].n}</text><text x="170" y="50" font-size="13">${R === null ? '右' : items[R].n}</text></g></svg>`;
      ctx.say(L === null || R === null ? '點兩個，放上天平比比看。' : tilt === 0 ? '一樣重。' : `${items[tilt > 0 ? L : R].n}比較重。`);
    };
    chips(ctx, items.map((x) => x.n), (i) => { if (L === null || R !== null) { L = i; R = null; } else R = i; sfx('tick'); draw(); });
    draw();
  },

  // 剪刀石頭布
  rps(ctx) {
    const H = ['✊ 石頭', '✌ 剪刀', '✋ 布'];
    const beat = [1, 2, 0];
    chips(ctx, H, (i) => { ctx.say(`${H[i]} 贏 ${H[beat[i]]}，輸給 ${H[beat.indexOf(i)]}。`); sfx('tick'); });
    ctx.say('點一個手勢，看它贏誰、輸給誰。');
  },
};
