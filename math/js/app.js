// 數學救援隊：畫面與遊戲流程
import { makeRng, newSeed } from './core.js';
import { GRADES, findSem, findType, pickTypes, ROUND_SIZE } from './curriculum.js';
import { speak, stopSpeak, sfx, setMuted, isMuted } from './audio.js';
import { createPlayer } from './anim.js';
import * as store from './store.js';
import { icon } from './art.js';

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
});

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
  const wrongN = store.get().wrong.length;
  app.innerHTML = `
    <section class="home">
      <div class="hero">
        <div class="hero-icons">${icon('bone')}${icon('cone')}${icon('bucket')}${icon('star')}</div>
        <h2>數學救援隊出動！</h2>
        <p>選一個學期，每一回合 10 題，每種題型都會練到。</p>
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
      <div class="home-tools">
        <button class="tool" id="goReview" ${wrongN ? '' : 'disabled'}>📒 錯題本練習<small>${wrongN ? `${wrongN} 題待訂正` : '目前沒有錯題'}</small></button>
        <button class="tool" id="goParent">👨‍👩‍👧 家長專區<small>看各題型答對率</small></button>
      </div>
    </section>`;
  app.querySelectorAll('[data-sem]').forEach((b) => b.addEventListener('click', () => startRound(b.dataset.sem)));
  $('#goReview').addEventListener('click', startReview);
  $('#goParent').addEventListener('click', showParent);
  $('#btnBack').hidden = true;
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
  app.innerHTML = `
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
    </section>`;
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
      <div class="fb-btns"><button class="btn ghost" id="pHome">回首頁</button><button class="btn danger" id="pReset">清除所有紀錄</button></div>
    </section>`;
  $('#btnBack').hidden = false;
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

$('#btnBack').addEventListener('click', () => {
  if (round && round.i < round.items.length - 1 && !confirm('要離開這一回合嗎？這回合還沒做完喔。')) return;
  showHome();
});

showHome();
