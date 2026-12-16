// 數學救援隊：畫面與遊戲流程
import { makeRng, newSeed } from './core.js';
import { GRADES, findSem, findType, pickTypes, ROUND_SIZE } from './curriculum.js';
import { speak, stopSpeak, sfx, setMuted, isMuted } from './audio.js';
import { createPlayer, setSlow } from './anim.js';
import * as store from './store.js';
import { icon } from './art.js';
import { mountBoard } from './whiteboard.js';

// 資優專區（年級 1～6）和益智挑戰（p1～p3）共用同一套畫面。
// 這兩區的題目檔很大，等首頁先出來再在背景載入，開網頁才不會等很久。
const ZONES = {
  gifted: { list: [], themes: [], icon: '🧠', title: '資優數學' },
  puzzle: { list: [], themes: [], icon: '🧩', title: '益智挑戰' },
};
let GIFTED = ZONES.gifted.list, PUZZLE = ZONES.puzzle.list, LAB = [], mountPlay = null, extrasOk = false, extrasP = null;
function loadExtras() {
  extrasP ||= Promise.all([import('./gifted/index.js'), import('./puzzle/index.js'), import('./puzzle/play.js'), import('./lab/index.js')]).then(([G, P, PL, LB]) => {
    GIFTED = ZONES.gifted.list = G.GIFTED; ZONES.gifted.themes = G.THEMES;
    PUZZLE = ZONES.puzzle.list = P.PUZZLE; ZONES.puzzle.themes = P.PZ_THEMES;
    mountPlay = PL.mountPlay;
    LAB = LB.LAB;
    extrasOk = true;
  }).catch((e) => { extrasP = null; throw e; });
  return extrasP;
}
// 還在載入時，畫面上標 data-wait 的區塊；載完後若畫面還在，就重畫一次
function whenExtras(redraw) {
  if (extrasOk) return;
  loadExtras().then(() => { if (app.querySelector('[data-wait]')) redraw(); }, () => {
    app.querySelectorAll('[data-wait]').forEach((el) => { el.innerHTML = '<p class="empty">載入失敗，請重新整理網頁。</p>'; });
  });
}
const WAIT = '<button class="gg" disabled data-wait><small>載入中…</small></button>';
const zoneOf = (gid) => (typeof gid === 'string' ? ZONES.puzzle : ZONES.gifted);

const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const CIRCLED = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';

const player = createPlayer({
  modal: $('#animModal'),
  stageEl: $('#stage'),
  capEl: $('#caption'),
  replayBtn: $('#animReplay'),
  closeBtn: $('#animClose'),
  slowBtn: $('#animSlow'),
  onSlow: (v) => store.setSetting('slow', v),
});
setSlow(!!store.get().settings.slow);

// ---------- 聲音開關 ----------
const btnSound = $('#btnSound');
function syncSound() {
  btnSound.textContent = isMuted() ? '🔇' : '🔊';
  btnSound.setAttribute('aria-label', isMuted() ? '目前靜音，按一下開啟聲音' : '目前有聲音，按一下靜音');
}
setMuted(!!store.get().settings.muted);
syncSound();
btnSound.addEventListener('click', () => {
  setMuted(!isMuted());
  store.setSetting('muted', isMuted());
  syncSound();
});

// ---------- 出題 ----------
function build(type, seed) {
  for (let tries = 0; tries < 6; tries++) {
    try {
      const q = type.gen(makeRng(seed));
      if (q.choices.length === 4 && q.choices.some((c) => c.value === q.answer)) return { q, seed };
    } catch (e) {
      console.warn('出題失敗，換一題', type.id, seed, e);
    }
    seed = newSeed();
  }
  throw new Error('無法出題：' + type.id);
}

let round = null;
let backFn = null; // 左上角返回鍵要回哪裡（資優專區用）

function startRound(semId) {
  const sem = findSem(semId);
  const rng = makeRng(newSeed());
  const types = pickTypes(sem, store.get().stats, rng);
  const items = types.map((type) => {
    const { q, seed } = build(type, newSeed());
    return { type, no: sem.types.indexOf(type) + 1, seed, q };
  });
  round = { sem, items, i: 0, results: [], review: false };
  showQuestion();
}

function startReview() {
  const list = store.get().wrong.slice(0, ROUND_SIZE);
  const items = list
    .map((w) => {
      const f = findType(w.typeId);
      if (!f) return null;
      return { type: f.type, no: f.no, seed: w.seed, q: build(f.type, w.seed).q, semShort: f.sem.short };
    })
    .filter(Boolean);
  if (!items.length) return showHome();
  round = { sem: { name: '錯題本練習', short: '錯題' }, items, i: 0, results: [], review: true };
  showQuestion();
}

// ---------- 首頁 ----------
function showHome() {
  player.close();
  stopSpeak();
  round = null;
  backFn = null;
  const wrongN = store.get().wrong.length;
  const gd = store.get().gifted || {};
  const labSeen = store.get().lab || {};
  app.innerHTML = `
    <section class="home">
      <div class="hero">
        <div class="hero-icons">${icon('bone')}${icon('cone')}${icon('bucket')}${icon('star')}</div>
        <h2>數學救援隊出動！</h2>
        <p>選一個學期，每一回合 10 題，會輪流練到每一種題型（先出練得比較少的）。</p>
      </div>
      <div class="grades">
        ${GRADES.map(
          (g) => `
          <div class="grade ${g.sems.some((s) => s.types.length) ? '' : 'locked'}">
            <h3>${g.name}</h3>
            <div class="sems">
              ${g.sems
                .map((s) =>
                  s.types.length
                    ? `<button class="sem" data-sem="${s.id}"><b>${s.short}</b><small>${s.types.length} 種題型</small></button>`
                    : `<button class="sem" disabled><b>${s.short}</b><small>即將推出</small></button>`,
                )
                .join('')}
            </div>
          </div>`,
        ).join('')}
      </div>
      <div class="gifted-home">
        <h3>🧠 資優數學專區</h3>
        <p>深度思考題：慢慢想、可以打開提示，自己想出來就拿一顆星！</p>
        <div class="ggrades">
          ${extrasOk ? '' : WAIT}${GIFTED.map((g) => {
            if (!g.problems.length) return `<button class="gg" disabled><b>${g.short}</b><small>即將推出</small></button>`;
            const stars = g.problems.filter((p) => gd[p.id]?.best === 'star').length;
            return `<button class="gg" data-gg="${g.id}"><b>${g.short}</b><small>${g.problems.length} 題 · ⭐ ${stars}</small></button>`;
          }).join('')}
        </div>
      </div>
      <div class="gifted-home puzzle-home">
        <h3>🧩 益智挑戰</h3>
        <p>換個角度想一想！每題都可以「動手試試看」，也可以按 🎲 隨機出題。</p>
        <div class="ggrades pz">
          ${extrasOk ? '' : WAIT}${PUZZLE.map((g) => {
            if (!g.problems.length) return `<button class="gg" disabled><b>${g.short}</b><small>${g.sub}<br>即將推出</small></button>`;
            const stars = g.problems.filter((p) => gd[p.id]?.best === 'star').length;
            return `<button class="gg" data-gg="${g.id}"><b>${g.short}</b><small>${g.sub}<br>${g.problems.length} 題 · ⭐ ${stars}</small></button>`;
          }).join('')}
        </div>
      </div>
      <div class="gifted-home lab-home">
        <h3>🎬 概念動畫教室</h3>
        <p>不用作答，按一下就看動畫：把課本裡的觀念「演」給你看！</p>
        <div class="ggrades lab">
          ${extrasOk ? '' : WAIT}${LAB.map((g) => {
            const seen = g.lessons.filter((l) => labSeen[l.id]).length;
            return `<button class="gg" data-lab="${g.id}"><b>${g.short}</b><small>${g.lessons.length} 部 · 看過 ${seen}</small></button>`;
          }).join('')}
        </div>
      </div>
      <div class="home-tools">
        <button class="tool" id="goReview" ${wrongN ? '' : 'disabled'}>📒 錯題本練習<small>${wrongN ? `${wrongN} 題待訂正` : '目前沒有錯題'}</small></button>
        <button class="tool" id="goParent">👨‍👩‍👧 家長專區<small>看各題型答對率</small></button>
      </div>
    </section>`;
  app.querySelectorAll('[data-sem]').forEach((b) => b.addEventListener('click', () => startRound(b.dataset.sem)));
  $('#goReview').addEventListener('click', startReview);
  app.querySelectorAll('[data-gg]').forEach((b) => b.addEventListener('click', () => showGiftedList(/^\d+$/.test(b.dataset.gg) ? +b.dataset.gg : b.dataset.gg)));
  app.querySelectorAll('[data-lab]').forEach((b) => b.addEventListener('click', () => showLab(+b.dataset.lab)));
  $('#goParent').addEventListener('click', showParent);
  $('#btnBack').hidden = true;
  whenExtras(showHome);
}

// ---------- 作答 ----------
function showQuestion() {
  player.close();
  const it = round.items[round.i];
  const { q } = it;
  it.tries = 0;
  it.done = false;
  const dots = round.items
    .map((x, k) => {
      const r = round.results[k];
      return `<span class="pdot ${k === round.i ? 'now' : ''} ${r || ''}"></span>`;
    })
    .join('');
  app.innerHTML = `<div class="qsplit">
    <section class="quiz">
      <div class="progress"><span class="ptext">${round.sem.short} · 第 ${round.i + 1} / ${round.items.length} 題</span><div class="pdots">${dots}</div></div>
      <div class="qcard">
        <div class="qhead"><span class="qtag">${it.semShort ? it.semShort + ' ' : ''}${CIRCLED[it.no - 1] || it.no} ${esc(it.type.name)}</span>
          <button class="speak" id="btnSpeak" aria-label="再唸一次題目">🔊 唸題目</button></div>
        <p class="qtext">${esc(q.text)}</p>
        ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
      </div>
      <div class="choices ${q.choices.some((c) => c.html) ? 'pics' : ''}">
        ${q.choices
          .map(
            (c, k) =>
              `<button class="choice" data-k="${k}" aria-label="${esc(c.label)}">${c.html ? `<span class="chtml">${c.html}</span>` : `<span class="clabel">${esc(c.label)}</span>`}</button>`,
          )
          .join('')}
      </div>
      <div class="feedback" id="fb" hidden></div>
    </section><aside class="wb" id="wb"></aside></div>`;
  mountBoard($('#wb'));
  $('#btnBack').hidden = false;
  $('#btnSpeak').addEventListener('click', () => {
    sfx('tap');
    speak(q.text, { interrupt: true });
  });
  app.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => choose(b)));
  speak(q.text, { interrupt: true });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function choose(btn) {
  const it = round.items[round.i];
  if (it.done || btn.disabled) return;
  const c = it.q.choices[+btn.dataset.k];
  const ok = c.value === it.q.answer;
  it.tries++;
  const fb = $('#fb');
  if (ok) {
    btn.classList.add('right');
    sfx(it.tries === 1 ? 'yay' : 'ding');
    burst(btn);
    finish(it.tries === 1 ? 'first' : 'second');
    return;
  }
  btn.classList.add('wrong');
  btn.disabled = true;
  sfx('oops');
  if (it.tries === 1) {
    fb.hidden = false;
    fb.className = 'feedback hint';
    fb.innerHTML = `<p class="fb-title">再想一想 🤔</p><p>${esc(it.q.hint)}</p>`;
    speak('再想一想。' + it.q.hint, { interrupt: true });
    return;
  }
  // 第二次也錯：公布答案
  app.querySelectorAll('.choice').forEach((b) => {
    if (it.q.choices[+b.dataset.k].value === it.q.answer) b.classList.add('right', 'reveal');
  });
  finish('miss');
}

function finish(result) {
  const it = round.items[round.i];
  it.done = true;
  round.results[round.i] = result;
  app.querySelectorAll('.choice').forEach((b) => (b.disabled = true));
  store.record({ typeId: it.type.id, seed: it.seed, text: it.q.text, result, review: round.review });
  const title = { first: '答對了！太厲害了 🎉', second: '答對了！有想出來很棒 👍', miss: '這題有點難，我們一起看答案 💪' }[result];
  const fb = $('#fb');
  fb.hidden = false;
  fb.className = `feedback ${result}`;
  const last = round.i === round.items.length - 1;
  const ansLabel = it.q.choices.find((c) => c.value === it.q.answer);
  fb.innerHTML = `
    <p class="fb-title">${title}</p>
    ${result === 'miss' && !ansLabel.html ? `<p class="fb-ans">正確答案：<b>${esc(ansLabel.label)}</b></p>` : ''}
    <p>${esc(it.q.explain)}</p>
    <div class="fb-btns">
      <button class="btn ghost" id="btnAnim">▶ 觀賞動畫</button>
      <button class="btn" id="btnNext">${last ? '看成績 ➜' : '下一題 ➜'}</button>
    </div>`;
  speak(title.replace(/[^\p{L}\p{N}，！。]/gu, '') + (result === 'miss' ? it.q.explain : ''), { interrupt: true });
  $('#btnAnim').addEventListener('click', () => {
    stopSpeak();
    player.open((S) => it.q.anim(S));
  });
  $('#btnNext').addEventListener('click', () => {
    stopSpeak();
    sfx('tap');
    if (last) showResult();
    else {
      round.i++;
      showQuestion();
    }
  });
  fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function burst(el) {
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 10; i++) {
    const s = document.createElement('div');
    s.className = 'spark';
    s.innerHTML = icon('star');
    s.style.left = `${r.left + r.width / 2}px`;
    s.style.top = `${r.top + r.height / 2}px`;
    const a = (i / 10) * Math.PI * 2;
    s.style.setProperty('--dx', `${Math.cos(a) * (60 + Math.random() * 50)}px`);
    s.style.setProperty('--dy', `${Math.sin(a) * (60 + Math.random() * 50)}px`);
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 900);
  }
}

// ---------- 結果 ----------
function showResult() {
  const first = round.results.filter((r) => r === 'first').length;
  const second = round.results.filter((r) => r === 'second').length;
  const total = round.items.length;
  if (!round.review) store.addHistory({ sem: round.sem.id, first, second, total });
  const msg = first === total ? '全部一次就答對，救援任務大成功！' : first + second >= total * 0.7 ? '表現很棒！錯的題目可以再練一次。' : '辛苦了！多練幾次一定會越來越厲害。';
  app.innerHTML = `
    <section class="result">
      <h2>${round.review ? '錯題練習完成！' : '任務完成！'}</h2>
      <div class="score"><b>${first}</b><span>/ ${total} 題一次答對</span></div>
      ${second ? `<p class="sub">另外有 ${second} 題第二次答對</p>` : ''}
      <p class="msg">${msg}</p>
      <ol class="rlist">
        ${round.items
          .map((it, k) => {
            const r = round.results[k];
            const mark = { first: '⭐', second: '👍', miss: '💪' }[r];
            return `<li class="${r}"><span>${mark}</span><span class="rname">${CIRCLED[it.no - 1] || ''} ${esc(it.type.name)}</span><button class="mini" data-k="${k}">▶ 動畫</button></li>`;
          })
          .join('')}
      </ol>
      <p class="legend">⭐ 一次答對　👍 第二次答對　💪 下次加油（已放進錯題本）</p>
      <div class="fb-btns">
        ${round.review ? '' : `<button class="btn" id="again">再玩一回合</button>`}
        <button class="btn ghost" id="home">回首頁</button>
      </div>
    </section>`;
  sfx(first >= total * 0.7 ? 'yay' : 'ding');
  speak(`${round.review ? '錯題練習完成' : '任務完成'}！一次答對 ${first} 題。${msg}`, { interrupt: true });
  app.querySelectorAll('.mini').forEach((b) =>
    b.addEventListener('click', () => {
      const it = round.items[+b.dataset.k];
      stopSpeak();
      player.open((S) => it.q.anim(S));
    }),
  );
  const semId = round.sem.id;
  $('#again')?.addEventListener('click', () => startRound(semId));
  $('#home').addEventListener('click', showHome);
}

// ---------- 家長專區 ----------
function showParent(semId) {
  backFn = null;
  player.close();
  stopSpeak();
  const d = store.get();
  const sems = GRADES.flatMap((g) => g.sems).filter((s) => s.types.length);
  const cur = sems.find((s) => s.id === semId) || sems[0];
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const rows = cur.types
    .map((t, i) => {
      const s = d.stats[t.id] || { n: 0, first: 0, second: 0, miss: 0 };
      const p = pct(s.first, s.n);
      const level = !s.n ? 'none' : p >= 80 ? 'good' : p >= 50 ? 'ok' : 'weak';
      return `<tr class="${level}"><td>${CIRCLED[i]} ${esc(t.name)}</td><td>${s.n}</td>
        <td><div class="pwrap"><div class="pbar"><i style="width:${p}%"></i></div><span>${s.n ? p + '%' : '—'}</span></div></td>
        <td class="small">${s.n ? `${s.second} / ${s.miss}` : ''}</td></tr>`;
    })
    .join('');
  const fmt = (t) => {
    const x = new Date(t);
    return `${x.getMonth() + 1}/${x.getDate()} ${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}`;
  };
  const wrong = d.wrong
    .map((w, k) => {
      const f = findType(w.typeId);
      return `<li><div><span class="qtag">${f ? f.sem.short + ' ' + esc(f.type.name) : ''}</span><small>${fmt(w.at)}</small></div><p>${esc(w.text)}</p>
        <div class="wbtns"><button class="mini" data-anim="${k}">▶ 看動畫</button><button class="mini ghost" data-del="${k}">已會了，移除</button></div></li>`;
    })
    .join('');
  const hist = d.history
    .filter((h) => h.sem === cur.id)
    .slice(0, 10)
    .map((h) => `<li><span>${fmt(h.at)}</span><b>${h.first} / ${h.total}</b><small>${h.second ? `（第二次答對 ${h.second}）` : ''}</small></li>`)
    .join('');
  app.innerHTML = `
    <section class="parent">
      <h2>家長專區</h2>
      <p class="note">紀錄只存在這台裝置的瀏覽器裡，換手機或清除瀏覽資料就會不見。</p>
      <div class="tabs">${sems.map((s) => `<button class="tab ${s.id === cur.id ? 'on' : ''}" data-sem="${s.id}">${s.name}</button>`).join('')}</div>
      <h3>各題型一次答對率</h3>
      <table class="stats"><thead><tr><th>題型</th><th>練習</th><th>一次答對率</th><th class="small">二次對 / 錯</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="legend"><span class="lg good"></span>80% 以上　<span class="lg ok"></span>50–79%　<span class="lg weak"></span>需要加強</p>
      <h3>最近回合（${cur.short}）</h3>
      ${hist ? `<ul class="hist">${hist}</ul>` : '<p class="empty">還沒有玩過這個學期。</p>'}
      <h3>錯題本（${d.wrong.length} 題）</h3>
      ${d.wrong.length ? `<button class="btn" id="pReview">讓孩子練習錯題（最多 ${ROUND_SIZE} 題）</button><ul class="wrong">${wrong}</ul>` : '<p class="empty">目前沒有錯題，太棒了！</p>'}
      <h3>資優數學專區</h3>
      ${extrasOk ? giftedParent(ZONES.gifted) : '<p class="empty" data-wait>載入中…</p>'}
      <h3>益智挑戰</h3>
      ${extrasOk ? giftedParent(ZONES.puzzle) : '<p class="empty" data-wait>載入中…</p>'}
      <div class="fb-btns"><button class="btn ghost" id="pHome">回首頁</button><button class="btn danger" id="pReset">清除所有紀錄</button></div>
    </section>`;
  $('#btnBack').hidden = false;
  whenExtras(() => showParent(cur.id));
  app.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => showParent(b.dataset.sem)));
  app.querySelectorAll('[data-anim]').forEach((b) =>
    b.addEventListener('click', () => {
      const w = d.wrong[+b.dataset.anim];
      const f = findType(w.typeId);
      if (f) player.open((S) => build(f.type, w.seed).q.anim(S));
    }),
  );
  app.querySelectorAll('[data-del]').forEach((b) =>
    b.addEventListener('click', () => {
      const w = d.wrong[+b.dataset.del];
      store.removeWrong(w.typeId, w.seed);
      showParent(cur.id);
    }),
  );
  $('#pReview')?.addEventListener('click', startReview);
  $('#pHome').addEventListener('click', showHome);
  $('#pReset').addEventListener('click', () => {
    if (confirm('確定要清除所有作答紀錄和錯題本嗎？')) {
      store.resetAll();
      showParent(cur.id);
    }
  });
}

// ---------- 資優數學專區 ----------
const LV = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
// ---------- 概念動畫教室 ----------
function showLab(gid) {
  player.close();
  stopSpeak();
  round = null;
  backFn = showHome;
  const g = LAB.find((x) => x.id === gid);
  const seen = store.get().lab || {};
  app.innerHTML = `
    <section class="glist labl">
      <div class="ghead">
        <h2>🎬 概念動畫教室・${g.name}</h2>
        <p>看過 <b>${g.lessons.filter((l) => seen[l.id]).length}</b> / ${g.lessons.length} 部</p>
        <p class="note">選一個觀念看動畫。看完可以按「再看一次」，或按「慢速」慢慢看。</p>
      </div>
      <div class="gcards lcards">${g.lessons
        .map((l, i) => `<button class="gcard lcard ${seen[l.id] ? 'seen' : ''}" data-li="${i}"><span class="lic">${l.icon}</span><span class="gname">${esc(l.title)}</span><span class="lsub">${esc(l.sub)}</span><span class="gst">${seen[l.id] ? '✅' : ''}</span></button>`)
        .join('')}</div>
      <div class="fb-btns"><button class="btn ghost" id="gHome">回首頁</button></div>
    </section>`;
  $('#btnBack').hidden = false;
  app.querySelectorAll('[data-li]').forEach((b) => b.addEventListener('click', () => {
    const l = g.lessons[+b.dataset.li];
    store.markLab(l.id);
    b.classList.add('seen');
    b.querySelector('.gst').textContent = '✅';
    player.open(l.run);
  }));
  $('#gHome').addEventListener('click', showHome);
  window.scrollTo({ top: 0 });
}

const GMARK = { star: '⭐', hint: '👍', miss: '💪' };

function showGiftedList(gid) {
  player.close();
  stopSpeak();
  round = null;
  backFn = showHome;
  const Zn = zoneOf(gid);
  const g = Zn.list.find((x) => x.id === gid);
  const gd = store.get().gifted || {};
  const done = g.problems.filter((p) => gd[p.id]).length;
  const stars = g.problems.filter((p) => gd[p.id]?.best === 'star').length;
  app.innerHTML = `
    <section class="glist">
      <div class="ghead">
        <h2>${Zn.icon} ${Zn.title}・${g.name}</h2>
        <p>已挑戰 <b>${done}</b> / ${g.problems.length} 題　⭐ <b>${stars}</b></p>
        <p class="note">不用急，慢慢想。想不出來可以打開提示；沒看提示、第一次就答對，就能拿到一顆 ⭐。</p>
        ${Zn === ZONES.puzzle ? '<button class="btn" id="gRand">🎲 隨機出題</button>' : ''}
      </div>
      ${Zn.themes.map((th) => {
        const list = g.problems.map((p, i) => ({ p, i })).filter(({ p }) => p.theme === th);
        if (!list.length) return '';
        return `<h3 class="gtheme">${th}</h3><div class="gcards">${list
          .map(({ p, i }) => {
            const r = gd[p.id]?.best;
            return `<button class="gcard ${r || ''}" data-gi="${i}"><span class="gno">${i + 1}</span><span class="gname">${esc(p.name)}</span><span class="glv">${LV(p.level)}</span><span class="gst">${r ? GMARK[r] : ''}</span></button>`;
          })
          .join('')}</div>`;
      }).join('')}
      <p class="legend">⭐ 自己想出來　👍 用了提示或第二次答對　💪 再挑戰一次</p>
      <div class="fb-btns"><button class="btn ghost" id="gHome">回首頁</button></div>
    </section>`;
  $('#btnBack').hidden = false;
  app.querySelectorAll('[data-gi]').forEach((b) => b.addEventListener('click', () => showGifted(gid, +b.dataset.gi)));
  $('#gHome').addEventListener('click', showHome);
  $('#gRand')?.addEventListener('click', () => showGifted(gid, randIdx(g, -1), true));
  window.scrollTo({ top: 0 });
}

function buildGifted(p) {
  let seed = newSeed();
  for (let tries = 0; tries < 6; tries++) {
    try {
      const q = p.gen(makeRng(seed));
      if (q.choices.length === 4 && q.choices.some((c) => c.value === q.answer)) return q;
    } catch (e) {
      console.warn('出題失敗，換一題', p.id, seed, e);
    }
    seed = newSeed();
  }
  throw new Error('無法出題：' + p.id);
}

const randIdx = (g, not) => { let i; do i = Math.floor(Math.random() * g.problems.length); while (i === not && g.problems.length > 1); return i; };

function showGifted(gid, idx, rand = false) {
  player.close();
  const Zn = zoneOf(gid);
  const g = Zn.list.find((x) => x.id === gid);
  const p = g.problems[idx];
  const q = buildGifted(p);
  const st = { tries: 0, hints: 0, done: false };
  backFn = () => showGiftedList(gid);
  app.innerHTML = `<div class="qsplit">
    <section class="quiz gifted">
      <div class="progress"><span class="ptext">${Zn.icon} ${Zn.title.slice(0, 2)}・${g.name} · ${rand ? `🎲 隨機出題（第 ${idx + 1} 題）` : `第 ${idx + 1} / ${g.problems.length} 題`}</span><span class="glv big">${LV(p.level)}</span></div>
      <div class="qcard">
        <div class="qhead"><span class="qtag">${esc(p.theme)} · ${esc(p.name)}</span>
          <button class="speak" id="btnSpeak" aria-label="再唸一次題目">🔊 唸題目</button></div>
        <p class="qtext">${esc(q.text)}</p>
        ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
      </div>
      ${q.play ? '<details class="playbox" open><summary>🖐 動手試試看</summary><div id="play"></div></details>' : ''}
      <div class="hints">
        <button class="hbtn" id="h1">💡 提示一</button>
        <button class="hbtn" id="h2" disabled>💡 提示二</button>
      </div>
      <div class="hintbox" id="hbox" hidden></div>
      <div class="choices ${q.choices.some((c) => c.html) ? 'pics' : ''}">
        ${q.choices
          .map(
            (c, k) =>
              `<button class="choice" data-k="${k}" aria-label="${esc(c.label)}">${c.html ? `<span class="chtml">${c.html}</span>` : `<span class="clabel">${esc(c.label)}</span>`}</button>`,
          )
          .join('')}
      </div>
      <div class="feedback" id="fb" hidden></div>
    </section><aside class="wb" id="wb"></aside></div>`;
  mountBoard($('#wb'));
  $('#btnBack').hidden = false;
  if (q.play) mountPlay($('#play'), q.play);
  const showHint = (k) => {
    if (st.hints >= k) return;
    st.hints = k;
    const box = $('#hbox');
    box.hidden = false;
    box.innerHTML = q.hints.slice(0, k).map((h, i) => `<p><b>提示${i ? '二' : '一'}：</b>${esc(h)}</p>`).join('');
    $('#h1').disabled = true;
    $('#h2').disabled = k >= 2;
    speak(`提示${k === 1 ? '一' : '二'}：` + q.hints[k - 1], { interrupt: true });
  };
  $('#h1').addEventListener('click', () => { sfx('tap'); showHint(1); });
  $('#h2').addEventListener('click', () => { sfx('tap'); showHint(2); });
  $('#btnSpeak').addEventListener('click', () => {
    sfx('tap');
    speak(q.text, { interrupt: true });
  });
  const finish = (result) => {
    st.done = true;
    app.querySelectorAll('.choice').forEach((b) => (b.disabled = true));
    $('#h1').disabled = $('#h2').disabled = true;
    store.recordGifted(p.id, result);
    const title = { star: '自己想出來了！拿到一顆星 ⭐', hint: '答對了！有用心想很棒 👍', miss: '這題真的很難，我們一起看解法 💪' }[result];
    const ans = q.choices.find((c) => c.value === q.answer);
    const last = !rand && idx === g.problems.length - 1;
    const fb = $('#fb');
    fb.hidden = false;
    fb.className = `feedback ${result === 'star' ? 'first' : result === 'hint' ? 'second' : 'miss'}`;
    fb.innerHTML = `
      <p class="fb-title">${title}</p>
      ${result === 'miss' ? `<p class="fb-ans">正確答案：<b>${esc(ans.label)}</b></p>` : ''}
      <p>${esc(q.explain)}</p>
      <div class="fb-btns">
        <button class="btn ghost" id="btnAnim">▶ 觀賞動畫</button>
        <button class="btn" id="btnNext">${last ? '回題目列表' : rand ? '🎲 下一題' : '下一題 ➜'}</button>
      </div>
      <div class="fb-btns"><button class="btn ghost small" id="btnList">題目列表</button><button class="btn ghost small" id="btnRetry">換數字再挑戰</button></div>`;
    speak(title.replace(/[^\p{L}\p{N}，！。]/gu, '') + (result === 'miss' ? q.explain : ''), { interrupt: true });
    $('#btnAnim').addEventListener('click', () => {
      stopSpeak();
      player.open((S) => q.anim(S));
    });
    $('#btnNext').addEventListener('click', () => {
      stopSpeak();
      sfx('tap');
      rand ? showGifted(gid, randIdx(g, idx), true) : last ? showGiftedList(gid) : showGifted(gid, idx + 1);
    });
    $('#btnList').addEventListener('click', () => showGiftedList(gid));
    $('#btnRetry').addEventListener('click', () => showGifted(gid, idx, rand));
    fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  app.querySelectorAll('.choice').forEach((btn) =>
    btn.addEventListener('click', () => {
      if (st.done || btn.disabled) return;
      const c = q.choices[+btn.dataset.k];
      st.tries++;
      if (c.value === q.answer) {
        btn.classList.add('right');
        sfx(st.tries === 1 && !st.hints ? 'yay' : 'ding');
        burst(btn);
        return finish(st.tries === 1 && !st.hints ? 'star' : 'hint');
      }
      btn.classList.add('wrong');
      btn.disabled = true;
      sfx('oops');
      if (st.tries === 1) {
        const fb = $('#fb');
        fb.hidden = false;
        fb.className = 'feedback hint';
        fb.innerHTML = '<p class="fb-title">再想一想 🤔</p><p>打開提示幫忙想想看，還有一次機會！</p>';
        showHint(Math.max(1, st.hints));
        return;
      }
      app.querySelectorAll('.choice').forEach((b) => {
        if (q.choices[+b.dataset.k].value === q.answer) b.classList.add('right', 'reveal');
      });
      finish('miss');
    }),
  );
  speak(q.text, { interrupt: true });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function giftedParent(Zn) {
  const gd = store.get().gifted || {};
  const rows = Zn.list.filter((g) => g.problems.length)
    .map((g) => {
      const cnt = (r) => g.problems.filter((p) => gd[p.id]?.best === r).length;
      const done = g.problems.filter((p) => gd[p.id]).length;
      const themes = Zn.themes.map((th) => {
        const ps = g.problems.filter((p) => p.theme === th);
        if (!ps.length) return '';
        const s = ps.filter((p) => gd[p.id]?.best === 'star').length;
        const d = ps.filter((p) => gd[p.id]).length;
        return `<tr><td class="small">　${th}</td><td>${d} / ${ps.length}</td><td>${s}</td><td class="small"></td></tr>`;
      }).join('');
      return `<tr class="grow"><td><b>${g.name}</b></td><td>${done} / ${g.problems.length}</td><td>${cnt('star')}</td><td class="small">${cnt('hint')} / ${cnt('miss')}</td></tr>${themes}`;
    })
    .join('');
  return `<table class="stats"><thead><tr><th>年級／主題</th><th>挑戰過</th><th>⭐</th><th class="small">👍 / 💪</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="legend">⭐ 沒看提示、第一次就答對　👍 用了提示或第二次答對　💪 還沒答對（每題記最好的一次）</p>`;
}

$('#btnBack').addEventListener('click', () => {
  if (backFn) return backFn();
  if (round && round.i < round.items.length - 1 && !confirm('要離開這一回合嗎？這回合還沒做完喔。')) return;
  showHome();
});

showHome();
