// 語音朗讀（瀏覽器內建中文語音）與簡單音效（Web Audio）

let muted = false;
let slowSpeech = false;
export const setSpeechSlow = (v) => (slowSpeech = !!v);
let voice = null;
const hasTTS = typeof window !== 'undefined' && 'speechSynthesis' in window;

function pickVoice() {
  const vs = speechSynthesis.getVoices();
  voice =
    vs.find((v) => /zh[-_]TW/i.test(v.lang)) ||
    vs.find((v) => /zh[-_]HK/i.test(v.lang)) ||
    vs.find((v) => /^zh/i.test(v.lang)) ||
    null;
}
if (hasTTS) {
  pickVoice();
  speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
}

export const isMuted = () => muted;
export function setMuted(v) {
  muted = v;
  if (v) stopSpeak();
}

// 把算式符號換成唸得出來的字
export function speechText(t) {
  return t
    .replace(/<[^>]+>/g, '')
    .replace(/\+/g, '加')
    .replace(/−/g, '減')
    .replace(/×/g, '乘')
    .replace(/=/g, '等於')
    .replace(/□/g, '框框')
    .replace(/＞|>/g, '大於')
    .replace(/＜|</g, '小於')
    .replace(/→/g, '，')
    .replace(/、/g, '，');
}

let token = 0;
export function stopSpeak() {
  token++;
  if (hasTTS) speechSynthesis.cancel();
}

// 回傳 Promise，唸完才 resolve；靜音時依字數等一下，讓小朋友有時間看
export function speak(text, { interrupt = false } = {}) {
  const plain = speechText(text);
  const readMs = Math.min(1000 + plain.length * (slowSpeech ? 240 : 180), slowSpeech ? 8000 : 6000);
  if (muted || !hasTTS) return new Promise((r) => setTimeout(r, readMs));
  if (interrupt) stopSpeak();
  const my = token;
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    const u = new SpeechSynthesisUtterance(plain);
    u.lang = 'zh-TW';
    if (voice) u.voice = voice;
    u.rate = slowSpeech ? 0.78 : 0.88;
    u.pitch = 1.08;
    u.onend = finish;
    u.onerror = finish;
    speechSynthesis.speak(u);
    // 保險：有些瀏覽器不會觸發 onend
    setTimeout(finish, 1500 + plain.length * (slowSpeech ? 480 : 400));
    // 被打斷時也結束
    const poll = setInterval(() => {
      if (token !== my) {
        clearInterval(poll);
        finish();
      }
      if (done) clearInterval(poll);
    }, 120);
  });
}

// ---------- 音效 ----------
let ctx = null;
function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, { type = 'sine', vol = 0.18, slide = 0 } = {}) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + start;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.linearRampToValueAtTime(freq + slide, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

export function sfx(name, n = 0) {
  if (muted) return;
  switch (name) {
    case 'ding':
      tone(880, 0, 0.18, { type: 'triangle' });
      tone(1320, 0.1, 0.3, { type: 'triangle' });
      break;
    case 'yay':
      [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.25, { type: 'triangle', vol: 0.15 }));
      break;
    case 'oops':
      tone(330, 0, 0.18, { type: 'square', vol: 0.06, slide: -60 });
      tone(247, 0.16, 0.26, { type: 'square', vol: 0.06, slide: -40 });
      break;
    case 'pop':
      tone(600 + Math.random() * 200, 0, 0.08, { type: 'sine', vol: 0.12, slide: 300 });
      break;
    case 'tick':
      tone(440 * Math.pow(2, Math.min(n, 24) / 12), 0, 0.12, { type: 'triangle', vol: 0.12 });
      break;
    case 'swoosh':
      tone(900, 0, 0.25, { type: 'sine', vol: 0.06, slide: -600 });
      break;
    case 'tap':
      tone(700, 0, 0.05, { type: 'sine', vol: 0.08 });
      break;
  }
}
