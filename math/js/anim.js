// 解答動畫的小舞台：每一題的 anim(S) 用這些積木把解法一步一步演出來
import { speak, stopSpeak, sfx, setSpeechSlow } from './audio.js';
import { icon } from './art.js';

export class Stopped extends Error {}

// 動畫速度：一般已經放慢；「慢速」再更慢，給剛開始看的小朋友
let slow = false;
export const isSlow = () => slow;
export function setSlow(v) {
  slow = !!v;
  setSpeechSlow(slow);
}
const pace = () => (slow ? 2 : 1.4);

export class Stage {
  constructor(el, cap) {
    this.el = el;
    this.cap = cap;
    this.alive = true;
    el.innerHTML = '';
    cap.textContent = '';
  }
  stop() {
    this.alive = false;
    stopSpeak();
  }
  chk() {
    if (!this.alive) throw new Stopped();
  }
  async wait(ms) {
    await new Promise((r) => setTimeout(r, ms * pace()));
    this.chk();
  }
  // 字幕＋語音，唸完才往下
  async say(text, pause = 600) {
    this.chk();
    this.cap.textContent = text;
    this.cap.classList.remove('flash');
    void this.cap.offsetWidth;
    this.cap.classList.add('flash');
    await speak(text, { interrupt: true });
    this.chk();
    if (pause) await this.wait(pause);
  }
  node(tag, cls, html, parent = this.el) {
    const d = document.createElement(tag);
    if (cls) d.className = cls;
    if (html != null) d.innerHTML = html;
    parent.appendChild(d);
    return d;
  }
  // 一個橫排容器
  box(cls = '', parent = this.el, label = '') {
    const wrap = this.node('div', 'sgroup ' + cls, null, parent);
    if (label) this.node('div', 'slabel', label, wrap);
    return this.node('div', 'sbox', null, wrap);
  }
  html(html, cls = '', parent = this.el) {
    return this.node('div', cls, html, parent);
  }
  // 物品一個一個跳出來
  async add(parent, kind, n, { stagger = 200, cls = '', o = {}, sound = true } = {}) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const it = this.node('div', 'it pop ' + cls, icon(kind, { ...o, ci: o.ci ?? i % 5 }), parent);
      out.push(it);
      if (sound) sfx('pop');
      await this.wait(stagger);
    }
    return out;
  }
  // 一次放好，不跳動
  put(parent, kind, n, { cls = '', o = {} } = {}) {
    const out = [];
    for (let i = 0; i < n; i++) out.push(this.node('div', 'it ' + cls, icon(kind, { ...o, ci: o.ci ?? i % 5 }), parent));
    return out;
  }
  // 一個一個亮起來並標上數字
  async count(items, { start = 1, stagger = 380, cls = '' } = {}) {
    let k = start;
    for (const it of items) {
      it.querySelector(':scope > .num')?.remove();
      this.node('span', 'num ' + cls, String(k), it);
      it.classList.add('lit');
      sfx('tick', k - start);
      k++;
      await this.wait(stagger);
    }
  }
  clearNums(items) {
    items.forEach((it) => {
      it.querySelector(':scope > .num')?.remove();
      it.classList.remove('lit');
    });
  }
  async cross(items, { stagger = 260 } = {}) {
    for (const it of items) {
      it.classList.add('crossed');
      sfx('pop');
      await this.wait(stagger);
    }
  }
  async gone(items, ms = 500) {
    items.forEach((it) => it.classList.add('gone'));
    sfx('swoosh');
    await this.wait(ms);
  }
  mark(items, cls = 'hl') {
    items.forEach((it) => it.classList.add(cls));
  }
  unmark(items, cls = 'hl') {
    items.forEach((it) => it.classList.remove(cls));
  }
  async eq(text, parent = this.el, cls = '') {
    const d = this.node('div', 'eq pop ' + cls, text, parent);
    sfx('ding');
    await this.wait(350);
    return d;
  }
  // FLIP：把東西平滑地搬到另一個容器
  async move(items, target, ms = 600) {
    const first = items.map((i) => i.getBoundingClientRect());
    items.forEach((i) => target.appendChild(i));
    items.forEach((it, k) => {
      const last = it.getBoundingClientRect();
      it.style.transition = 'none';
      it.style.transform = `translate(${first[k].left - last.left}px,${first[k].top - last.top}px)`;
    });
    void target.offsetWidth;
    items.forEach((it) => {
      it.style.transition = `transform ${ms}ms cubic-bezier(.3,.7,.3,1)`;
      it.style.transform = '';
    });
    sfx('swoosh');
    await this.wait(ms + 60);
    items.forEach((it) => (it.style.transition = ''));
  }
}

// 播放器：開關彈窗、重播
export function createPlayer({ modal, stageEl, capEl, replayBtn, closeBtn, slowBtn, onSlow }) {
  const syncSlow = () => {
    if (!slowBtn) return;
    slowBtn.textContent = slow ? '🐢 慢速：開' : '🐢 慢速：關';
    slowBtn.classList.toggle('on', slow);
  };
  syncSlow();
  slowBtn?.addEventListener('click', () => {
    setSlow(!slow);
    syncSlow();
    onSlow?.(slow);
  });
  let cur = null;
  let lastFn = null;
  async function run(fn) {
    if (cur) cur.stop();
    const S = new Stage(stageEl, capEl);
    cur = S;
    replayBtn.disabled = true;
    try {
      await fn(S);
      if (S.alive) S.cap.classList.add('done');
    } catch (e) {
      if (!(e instanceof Stopped)) {
        console.error(e);
        capEl.textContent = '動畫出了點問題，請按「再看一次」。';
      }
    } finally {
      if (cur === S) replayBtn.disabled = false;
    }
  }
  function open(fn) {
    syncSlow();
    lastFn = fn;
    modal.classList.remove('hidden');
    capEl.classList.remove('done');
    run(fn);
  }
  function close() {
    if (cur) cur.stop();
    cur = null;
    modal.classList.add('hidden');
  }
  replayBtn.addEventListener('click', () => {
    capEl.classList.remove('done');
    lastFn && run(lastFn);
  });
  closeBtn.addEventListener('click', close);
  return { open, close };
}
