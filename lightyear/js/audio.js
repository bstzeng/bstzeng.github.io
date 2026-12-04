// 聲音：用 Web Audio 即時生成環境音樂、引擎聲與介面音效（不需要音檔）
export class SpaceAudio {
  constructor() {
    this.ctx = null;
    this.on = false;
  }

  start() {
    if (this.ctx) { this.ctx.resume(); this.on = true; this.master.gain.setTargetAtTime(0.9, this.ctx.currentTime, 0.5); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = this.ctx = new AC();
    this.on = true;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.gain.setTargetAtTime(0.9, ctx.currentTime, 1.5);
    this.master.connect(ctx.destination);

    // 殘響（用雜訊做的衝擊響應）
    const conv = ctx.createConvolver();
    const len = ctx.sampleRate * 4;
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5);
    }
    conv.buffer = ir;
    this.reverb = ctx.createGain();
    this.reverb.gain.value = 0.55;
    this.reverb.connect(conv);
    conv.connect(this.master);

    // 環境音樂：緩慢變換的和弦墊音
    this.padBus = ctx.createGain();
    this.padBus.gain.value = 0.16;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.4;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.03;
    const lfoG = ctx.createGain(); lfoG.gain.value = 400;
    lfo.connect(lfoG); lfoG.connect(lp.frequency); lfo.start();
    this.padBus.connect(lp); lp.connect(this.master); lp.connect(this.reverb);
    this.voices = [];
    for (let i = 0; i < 4; i++) {
      const g = ctx.createGain(); g.gain.value = 0; g.connect(this.padBus);
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      o1.type = 'sawtooth'; o2.type = 'triangle';
      o2.detune.value = 7 + i * 2; o1.detune.value = -5;
      o1.connect(g); o2.connect(g); o1.start(); o2.start();
      this.voices.push({ g, o1, o2 });
    }
    // 和弦進行（D 小調的開放和弦，聽起來遼闊）
    this.chords = [
      [146.83, 220.0, 293.66, 329.63], [130.81, 196.0, 261.63, 329.63],
      [116.54, 174.61, 233.08, 293.66], [110.0, 164.81, 220.0, 277.18],
      [146.83, 220.0, 293.66, 349.23], [98.0, 146.83, 196.0, 246.94],
    ];
    this.chordIdx = 0;
    this.nextChord = ctx.currentTime;

    // 偶爾出現的高音「星光」
    this.sparkleAt = ctx.currentTime + 6;

    // 引擎聲：低頻正弦 + 濾波雜訊
    this.engG = ctx.createGain(); this.engG.gain.value = 0; this.engG.connect(this.master);
    this.engO = ctx.createOscillator(); this.engO.type = 'sine'; this.engO.frequency.value = 42; this.engO.connect(this.engG); this.engO.start();
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this.noise = ctx.createBufferSource(); this.noise.buffer = nb; this.noise.loop = true;
    this.noiseF = ctx.createBiquadFilter(); this.noiseF.type = 'bandpass'; this.noiseF.frequency.value = 200; this.noiseF.Q.value = 0.8;
    this.noiseG = ctx.createGain(); this.noiseG.gain.value = 0;
    this.noise.connect(this.noiseF); this.noiseF.connect(this.noiseG); this.noiseG.connect(this.master);
    this.noise.start();
  }

  stop() {
    if (!this.ctx) return;
    this.on = false;
    this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
  }

  toggle() { if (this.on) this.stop(); else this.start(); return this.on; }

  // level：0–1，代表速度的對數；warp：是否超光速
  update(level, warp) {
    if (!this.ctx || !this.on) return;
    const t = this.ctx.currentTime;
    if (t >= this.nextChord) {
      const ch = this.chords[this.chordIdx++ % this.chords.length];
      this.voices.forEach((v, i) => {
        v.o1.frequency.setTargetAtTime(ch[i] / 2, t, 1.5);
        v.o2.frequency.setTargetAtTime(ch[i], t, 1.5);
        v.g.gain.cancelScheduledValues(t);
        v.g.gain.setTargetAtTime(0.0, t, 1.2);
        v.g.gain.setTargetAtTime(0.22 - i * 0.03, t + 1.0, 2.5);
      });
      this.nextChord = t + 14;
    }
    if (t >= this.sparkleAt) {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sine';
      const notes = [587.33, 659.25, 880, 987.77, 1174.66];
      o.frequency.value = notes[Math.floor(Math.random() * notes.length)];
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.04, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 4);
      o.connect(g); g.connect(this.reverb); g.connect(this.master);
      o.start(t); o.stop(t + 4.2);
      this.sparkleAt = t + 5 + Math.random() * 9;
    }
    const lv = Math.max(0, Math.min(1, level));
    this.engG.gain.setTargetAtTime(lv > 0 ? 0.05 + lv * 0.09 : 0, t, 0.3);
    this.engO.frequency.setTargetAtTime(38 + lv * 70, t, 0.3);
    this.noiseG.gain.setTargetAtTime(lv > 0 ? 0.015 + lv * 0.05 + (warp ? 0.04 : 0) : 0, t, 0.3);
    this.noiseF.frequency.setTargetAtTime(150 + lv * 900 + (warp ? 600 : 0), t, 0.3);
  }

  blip(freq = 880, dur = 0.08, vol = 0.06) {
    if (!this.ctx || !this.on) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  chime() { this.blip(660, 0.25, 0.05); setTimeout(() => this.blip(990, 0.4, 0.04), 120); }
}
