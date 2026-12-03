// Web Audio 即時合成：音效＋每季一首 8-bit 小曲（晚上換安靜版）。不下載任何音檔。
let ac = null, master = null, musicGain = null, sfxGain = null;
let muted = false;
try { muted = localStorage.getItem('ranch.muted') === '1'; } catch (e) { /* 無痕模式 */ }

export function audioInit() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ac = new AC();
  master = ac.createGain();
  master.gain.value = muted ? 0 : 0.6;
  master.connect(ac.destination);
  musicGain = ac.createGain();
  musicGain.gain.value = 0.16;
  musicGain.connect(master);
  sfxGain = ac.createGain();
  sfxGain.gain.value = 0.5;
  sfxGain.connect(master);
}
export function isMuted() { return muted; }
export function setMuted(m) {
  muted = m;
  try { localStorage.setItem('ranch.muted', m ? '1' : '0'); } catch (e) { /* 無痕模式 */ }
  if (master) master.gain.value = m ? 0 : 0.6;
}

function tone(freq, dur, type = 'square', vol = 0.3, when = 0, slide = 0, dest = sfxGain) {
  if (!ac) return;
  const t = ac.currentTime + when;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest);
  o.start(t); o.stop(t + dur + 0.02);
}
let noiseBuf = null;
function noise(dur, vol = 0.3, filt = 1200, when = 0, type = 'lowpass') {
  if (!ac) return;
  if (!noiseBuf) {
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ac.currentTime + when;
  const s = ac.createBufferSource();
  s.buffer = noiseBuf;
  const f = ac.createBiquadFilter();
  f.type = type; f.frequency.value = filt;
  const g = ac.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(sfxGain);
  s.start(t, Math.random() * 0.5); s.stop(t + dur);
}

export function sfx(name) {
  if (!ac || muted) return;
  switch (name) {
    case 'till': noise(.12, .4, 500); tone(90, .1, 'triangle', .3); break;
    case 'water': noise(.25, .18, 2600, 0, 'bandpass'); break;
    case 'refill': noise(.4, .2, 900, 0, 'bandpass'); tone(300, .3, 'sine', .1, 0, 300); break;
    case 'plant': tone(520, .06, 'triangle', .2); tone(660, .06, 'triangle', .15, .05); break;
    case 'cut': noise(.08, .3, 3000, 0, 'highpass'); break;
    case 'harvest': tone(660, .08, 'square', .12); tone(880, .1, 'square', .12, .07); break;
    case 'chop': tone(140, .08, 'square', .25); noise(.06, .3, 1500); break;
    case 'fall': noise(.5, .4, 400); tone(120, .4, 'triangle', .3, 0, -60); break;
    case 'mine': tone(900, .05, 'square', .15); noise(.06, .3, 4000, 0, 'highpass'); break;
    case 'break': noise(.3, .4, 800); break;
    case 'pop': tone(700, .06, 'square', .15, 0, 400); break;
    case 'coin': tone(988, .07, 'square', .14); tone(1319, .16, 'square', .14, .07); break;
    case 'love': tone(660, .1, 'sine', .2); tone(880, .15, 'sine', .2, .1); break;
    case 'brush': noise(.18, .15, 5000, 0, 'highpass'); noise(.18, .15, 5000, .2, 'highpass'); break;
    case 'milk': noise(.3, .12, 1800, 0, 'bandpass'); tone(400, .2, 'sine', .1); break;
    case 'heal': [523, 659, 784].forEach((f, i) => tone(f, .12, 'triangle', .18, i * .08)); break;
    case 'build': tone(220, .08, 'square', .2); tone(220, .08, 'square', .2, .15); tone(330, .15, 'square', .2, .3); break;
    case 'place': tone(330, .05, 'square', .15); break;
    case 'click': tone(800, .03, 'square', .08); break;
    case 'bad': tone(200, .15, 'square', .15, 0, -80); break;
    case 'fanfare': [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, 'square', .14, i * .1)); break;
    case 'sleep': [784, 659, 523, 392].forEach((f, i) => tone(f, .3, 'triangle', .15, i * .2)); break;
    case 'baby': [659, 784, 988, 1319].forEach((f, i) => tone(f, .15, 'sine', .18, i * .09)); break;
    case 'step': tone(120, .03, 'triangle', .05); break;
    case 'door': tone(180, .06, 'triangle', .2); tone(140, .08, 'triangle', .2, .07); noise(.05, .15, 1200, .02); break;
  }
}

// ---------------------------------------------------------------- 音樂
const SCALES = [
  [0, 2, 4, 7, 9],        // 春：五聲大調
  [0, 2, 4, 5, 7, 9, 11], // 夏：大調
  [0, 2, 3, 5, 7, 8, 10], // 秋：小調
  [0, 3, 5, 7, 10],       // 冬：五聲小調
];
const ROOT = [60, 62, 57, 55];
const PROG = [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]];
let musicTimer = null, curSeason = -1, curNight = null, step = 0;
function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
function seeded(n) { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); }

export function music(season, night) {
  if (!ac) return;
  if (season === curSeason && night === curNight && musicTimer) return;
  curSeason = season; curNight = night;
  if (musicTimer) clearInterval(musicTimer);
  step = 0;
  const bpm = night ? 72 : [112, 120, 96, 84][season];
  const spb = 60 / bpm / 2;
  const scale = SCALES[season];
  const root = ROOT[season];
  // 依季節產生固定的 32 拍旋律
  const mel = [];
  let deg = 2;
  for (let i = 0; i < 32; i++) {
    const r = seeded(season * 100 + i);
    if (r < 0.22) mel.push(null);
    else { deg = Math.max(0, Math.min(scale.length * 2 - 1, deg + Math.round((seeded(season * 77 + i) - .5) * 4))); mel.push(deg); }
  }
  musicTimer = setInterval(() => {
    if (!ac || muted) { step++; return; }
    const i = step % 32;
    const bar = Math.floor(step / 8) % 4;
    const chord = PROG[bar];
    if (i % 8 === 0) for (const c of chord) tone(mtof(root - 12 + c), spb * 7, 'triangle', night ? .05 : .07, 0, 0, musicGain);
    if (!night && i % 2 === 0) tone(mtof(root - 24 + chord[0]), spb * 1.6, 'triangle', .1, 0, 0, musicGain);
    const d = mel[i];
    if (d !== null && (!night || i % 2 === 0)) {
      const oct = Math.floor(d / scale.length);
      const note = root + 12 + scale[d % scale.length] + oct * 12;
      tone(mtof(note), spb * (night ? 1.8 : 0.9), night ? 'sine' : 'square', night ? .06 : .045, 0, 0, musicGain);
    }
    step++;
  }, spb * 1000);
}
export function stopMusic() { if (musicTimer) clearInterval(musicTimer); musicTimer = null; curSeason = -1; }
