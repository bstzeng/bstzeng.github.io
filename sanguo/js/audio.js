// 棋盤三國：WebAudio 合成音效與五聲音階背景音樂
let ctx = null, master = null, musicGain = null, sfxGain = null;
let muted = false, musicOn = true, musicTimer = null, musicStep = 0, mood = 'calm';

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ctx.destination);
  sfxGain = ctx.createGain(); sfxGain.gain.value = 0.7; sfxGain.connect(master);
  musicGain = ctx.createGain(); musicGain.gain.value = 0.22; musicGain.connect(master);
  return ctx;
}
export function unlock() { const c = ensure(); if (c && c.state === 'suspended') c.resume(); }
export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.8; }
export function isMuted() { return muted; }

function tone(freq, dur, { type = 'sine', vol = 0.3, at = 0, attack = 0.005, slide = 0, dest } = {}) {
  const c = ensure(); if (!c) return;
  const t = c.currentTime + at;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest || sfxGain);
  o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, { vol = 0.3, at = 0, freq = 1200, q = 1, type = 'bandpass', slide = 0 } = {}) {
  const c = ensure(); if (!c) return;
  const t = c.currentTime + at;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = buf;
  const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (slide) f.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(sfxGain); s.start(t);
}
// 撥弦（古箏感）
function pluck(freq, at = 0, vol = 0.25, dest) {
  tone(freq, 1.2, { type: 'triangle', vol, at, attack: 0.003, dest });
  tone(freq * 2, 0.5, { type: 'sine', vol: vol * 0.35, at, attack: 0.003, dest });
}

export const sfx = {
  click() { tone(880, 0.06, { type: 'square', vol: 0.06 }); },
  select() { tone(660, 0.08, { type: 'triangle', vol: 0.15 }); tone(990, 0.1, { type: 'triangle', vol: 0.1, at: 0.05 }); },
  cancel() { tone(440, 0.08, { type: 'triangle', vol: 0.12, slide: 0.7 }); },
  step() { noise(0.05, { vol: 0.12, freq: 500, q: 2 }); },
  slash() { noise(0.18, { vol: 0.35, freq: 3000, q: 0.8, slide: 0.3 }); tone(180, 0.15, { type: 'sawtooth', vol: 0.12, slide: 0.5, at: 0.04 }); },
  hit() { noise(0.12, { vol: 0.4, freq: 300, q: 1, type: 'lowpass' }); tone(110, 0.15, { type: 'square', vol: 0.12, slide: 0.6 }); },
  crit() { tone(1200, 0.12, { type: 'square', vol: 0.12 }); noise(0.25, { vol: 0.5, freq: 2000, q: 0.6, slide: 0.2 }); tone(80, 0.3, { type: 'sawtooth', vol: 0.2, slide: 0.5 }); },
  arrow() { noise(0.22, { vol: 0.25, freq: 4000, q: 4, slide: 0.4 }); },
  fire() { noise(0.9, { vol: 0.45, freq: 600, q: 0.5, type: 'lowpass', slide: 3 }); tone(90, 0.6, { type: 'sawtooth', vol: 0.12, slide: 0.6 }); },
  rock() { noise(0.5, { vol: 0.5, freq: 200, q: 0.7, type: 'lowpass' }); tone(60, 0.4, { type: 'sine', vol: 0.4, slide: 0.5 }); },
  heal() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.4, { type: 'sine', vol: 0.12, at: i * 0.07 })); },
  buff() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, { type: 'triangle', vol: 0.12, at: i * 0.06 })); },
  debuff() { [400, 340, 280].forEach((f, i) => tone(f, 0.3, { type: 'sawtooth', vol: 0.08, at: i * 0.08 })); },
  roar() { noise(0.7, { vol: 0.5, freq: 250, q: 0.6, type: 'lowpass' }); tone(90, 0.7, { type: 'sawtooth', vol: 0.25, slide: 0.7 }); },
  break() { noise(0.35, { vol: 0.45, freq: 900, q: 0.5 }); tone(140, 0.25, { type: 'square', vol: 0.1, slide: 0.4 }); },
  chest() { [659, 784, 1046, 1318].forEach((f, i) => pluck(f, i * 0.08, 0.15)); },
  levelup() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.25, { type: 'square', vol: 0.07, at: i * 0.08 })); },
  retreat() { [392, 330, 262].forEach((f, i) => pluck(f, i * 0.15, 0.18)); },
  turn() { tone(196, 0.6, { type: 'sine', vol: 0.35 }); noise(0.5, { vol: 0.25, freq: 150, type: 'lowpass' }); tone(392, 0.4, { type: 'triangle', vol: 0.1, at: 0.05 }); },
  victory() { [392, 494, 587, 784, 587, 784, 988].forEach((f, i) => pluck(f, i * 0.14, 0.25)); },
  defeat() { [330, 311, 262, 196].forEach((f, i) => pluck(f, i * 0.3, 0.2)); },
  cutin() { noise(0.4, { vol: 0.35, freq: 1500, q: 0.6, slide: 0.2 }); tone(220, 0.4, { type: 'sawtooth', vol: 0.1, slide: 2 }); },
};

// 五聲音階 BGM（宮商角徵羽）
const PENTA = [0, 2, 4, 7, 9];
function noteFreq(base, deg) { const o = Math.floor(deg / 5), d = ((deg % 5) + 5) % 5; return base * Math.pow(2, (PENTA[d] + 12 * o) / 12); }
const MELODY = {
  calm:   { base: 293.66, beat: 0.42, seq: [0, 2, 4, 3, 2, -1, 0, null, 4, 5, 7, 5, 4, 2, 3, null, 2, 4, 3, 2, 0, 1, 0, null, -1, 0, 2, 1, 0, -2, 0, null] },
  battle: { base: 220.0,  beat: 0.24, seq: [0, 0, 3, 2, 0, 4, 3, null, 5, 4, 3, 2, 3, null, 4, 5, 7, 5, 4, 3, 4, 2, 0, null, 2, 3, 2, 0, -1, 0, null, null] },
  enemy:  { base: 207.65, beat: 0.26, seq: [0, null, 1, 0, -1, null, 0, 2, 1, null, 0, -1, -2, null, -1, null] },
};
export function setMood(m) { mood = m; }
export function setMusic(on) { musicOn = on; if (!on) stopMusic(); else startMusic(); }
export function isMusic() { return musicOn; }
export function startMusic() {
  if (!musicOn || musicTimer) return;
  const c = ensure(); if (!c) return;
  let next = c.currentTime + 0.1;
  musicTimer = setInterval(() => {
    const M = MELODY[mood];
    while (next < c.currentTime + 0.5) {
      const deg = M.seq[musicStep % M.seq.length];
      const at = next - c.currentTime;
      if (deg !== null) pluck(noteFreq(M.base, deg), at, 0.5, musicGain);
      if (musicStep % 4 === 0) {
        tone(noteFreq(M.base / 2, 0), M.beat * 3.5, { type: 'sine', vol: 0.35, at, dest: musicGain });
        if (mood !== 'calm') noise(0.12, { vol: 0.12, freq: 120, type: 'lowpass', at });
      }
      if (mood === 'battle' && musicStep % 8 === 6) noise(0.08, { vol: 0.08, freq: 200, type: 'lowpass', at });
      musicStep++; next += M.beat;
    }
  }, 120);
}
export function stopMusic() { clearInterval(musicTimer); musicTimer = null; }
