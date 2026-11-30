// 音效：全部以 Web Audio 即時合成（法術音效、環境音、中古風背景音樂）
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

export class Sound {
  constructor() { this.ctx = null; this.sfxOn = true; this.musicOn = true; this.night = false; this.last = {}; }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.gain.value = .9;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
    this.master.connect(comp); comp.connect(c.destination);
    this.sfx = c.createGain(); this.sfx.connect(this.master);
    this.mus = c.createGain(); this.mus.gain.value = .13; this.mus.connect(this.master);
    this.amb = c.createGain(); this.amb.gain.value = .5; this.amb.connect(this.sfx);
    // 殘響（給音樂與爆炸）
    this.verb = c.createConvolver(); this.verb.buffer = this.impulse(2.2); const vg = c.createGain(); vg.gain.value = .35; this.verb.connect(vg); vg.connect(this.master);
    const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = b;
    // 持續音：風、黑洞、環境
    this.windG = this.loopNoise('bandpass', 420, .8, 0); this.windLFO();
    this.droneG = c.createGain(); this.droneG.gain.value = 0; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 180;
    for (const f of [41, 41.6, 82.5]) { const o = c.createOscillator(); o.type = f > 80 ? 'sine' : 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(); }
    lp.connect(this.droneG); this.droneG.connect(this.sfx);
    this.breeze = this.loopNoise('lowpass', 500, .4, .05, this.amb);
    this.ambTimer = setInterval(() => this.ambTick(), 220);
    this.startMusic();
    this.apply();
  }
  impulse(sec) {
    const c = this.ctx, n = c.sampleRate * sec, b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
    return b;
  }
  loopNoise(type, f, q, g, dest) {
    const c = this.ctx, s = c.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true;
    const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const gn = c.createGain(); gn.gain.value = g; s.connect(fl); fl.connect(gn); gn.connect(dest || this.sfx); s.start();
    gn.filter = fl; return gn;
  }
  windLFO() { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.value = .35; g.gain.value = 260; o.connect(g); g.connect(this.windG.filter.frequency); o.start(); }
  apply() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.sfx.gain.setTargetAtTime(this.sfxOn ? 1 : 0, t, .05);
    this.mus.gain.setTargetAtTime(this.musicOn ? .13 : 0, t, .1);
  }
  setSfx(on) { this.sfxOn = on; this.apply(); }
  setMusic(on) { this.musicOn = on; this.apply(); }
  setNight(n) { this.night = n; }
  att(d) { return 1 / (1 + (d || 0) / 22); }
  throttle(k, dt) { const t = performance.now(); if (t - (this.last[k] || 0) < dt) return true; this.last[k] = t; return false; }

  // ---- 基本元件 ----
  noise(dur, type, f0, f1, q, g, att = .005, dest, delay = 0) {
    const c = this.ctx; if (!c) return;
    const t = c.currentTime + delay, s = c.createBufferSource(); s.buffer = this.noiseBuf;
    const fl = c.createBiquadFilter(); fl.type = type; fl.Q.value = q;
    fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const gn = c.createGain(); gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + att); gn.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(fl); fl.connect(gn); gn.connect(dest || this.sfx);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + .05);
    return gn;
  }
  tone(type, f0, f1, dur, g, att = .01, dest, delay = 0) {
    const c = this.ctx; if (!c) return;
    const t = c.currentTime + delay, o = c.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const gn = c.createGain(); gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + att); gn.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(gn); gn.connect(dest || this.sfx); o.start(t); o.stop(t + dur + .05);
    return gn;
  }

  // ---- 法術 ----
  cast(id, c) {
    if (!this.ctx) return;
    const k = .6 + c * .5;
    if (id === 'fire') { this.noise(.5, 'bandpass', 300, 1600, 1.2, .5 * k); this.tone('sine', 140, 70, .35, .3 * k); }
    if (id === 'ice') { this.tone('sine', 2400, 1800, .25, .15); this.tone('triangle', 3600, 3000, .18, .08, .005, undefined, .03); this.noise(.2, 'highpass', 3000, 6000, .7, .12); }
    if (id === 'bolt') { this.noise(.08, 'highpass', 4000, 3000, .5, .3); }
    if (id === 'meteor') { this.tone('sawtooth', 110, 55, 1, .12); this.tone('sine', 220, 110, 1.2, .2); }
    if (id === 'tornado') { this.noise(1.2, 'bandpass', 200, 900, 1.5, .5); }
    if (id === 'void') { this.tone('sawtooth', 220, 40, 1.4, .15); this.tone('sine', 110, 30, 1.6, .35); }
    if (id === 'nova') { this.noise(.5, 'highpass', 6000, 2500, .6, .3); }
    if (id === 'firewall') { this.noise(.8, 'lowpass', 2500, 300, .7, .4); }
    if (id === 'hydra') { this.tone('sawtooth', 90, 60, .6, .12); this.noise(.5, 'bandpass', 500, 200, 1, .3); }
    if (id === 'spear') { this.noise(.25, 'bandpass', 900, 3500, 2, .45); this.tone('square', 220, 110, .12, .08); }
    if (id === 'blizzard') { this.noise(1.4, 'bandpass', 300, 1400, 1, .4, .3); }
    if (id === 'storm') { this.noise(2, 'lowpass', 300, 80, .6, .5, .4); }
    if (id === 'wall') { /* 由 rumble 處理 */ }
    if (id === 'repair') { /* 由 repair 處理 */ }
  }
  boom(size, d) {
    if (!this.ctx) return;
    const a = this.att(d) * Math.min(1.4, .5 + size * .4), dl = Math.min(.5, d / 340);
    this.noise(.9 + size * .5, 'lowpass', 1600, 90, .8, .9 * a, .004, undefined, dl);
    this.tone('sine', 85, 32, .9 + size * .3, .9 * a, .004, undefined, dl);
    const g = this.noise(1.2 + size * .4, 'lowpass', 900, 120, .5, .35 * a, .01, this.verb, dl);
  }
  crash(n, d) {
    if (!this.ctx || this.throttle('crash', 140)) return;
    const a = this.att(d);
    for (let i = 0; i < Math.min(8, 2 + n / 3); i++) this.noise(.08 + Math.random() * .12, 'bandpass', 600 + Math.random() * 2400, 300, 3, .25 * a, .002, undefined, Math.random() * .35);
    this.noise(.6, 'lowpass', 500, 100, .7, .25 * a);
  }
  collapse(n, d) {
    if (!this.ctx || this.throttle('coll', 500)) return;
    const a = this.att(d) * Math.min(1, .4 + n / 120);
    this.noise(2.2, 'lowpass', 700, 60, .6, .7 * a, .05);
    for (let i = 0; i < 14; i++) this.noise(.12, 'bandpass', 500 + Math.random() * 1800, 300, 2.5, .2 * a, .002, undefined, Math.random() * 1.6);
  }
  thunder(d, c) {
    if (!this.ctx) return;
    const a = this.att(d * .5);
    this.noise(.12, 'highpass', 2500, 1200, .5, .6 * a);
    this.noise(.25, 'bandpass', 1800, 400, .8, .5 * a, .002, undefined, .02);
    this.noise(1.8 + c, 'lowpass', 600, 50, .6, .55 * a, .05, this.verb, .08);
  }
  ice(d) {
    if (!this.ctx || this.throttle('ice', 50)) return;
    const a = this.att(d);
    for (let i = 0; i < 5; i++) this.tone('sine', 2000 + Math.random() * 3500, 1500, .2 + Math.random() * .2, .08 * a, .002, undefined, Math.random() * .08);
    this.noise(.25, 'highpass', 4000, 2500, .6, .25 * a);
  }
  meteorFall() { this.tone('sawtooth', 1400, 160, 1.3, .06); this.noise(1.3, 'bandpass', 2500, 300, 2, .25, .4); }
  rumble(d) { if (!this.ctx) return; const a = this.att(d); this.noise(1.1, 'lowpass', 260, 60, .8, .7 * a, .05); for (let i = 0; i < 6; i++) this.noise(.1, 'bandpass', 400 + Math.random() * 600, 200, 2, .15 * a, .002, undefined, Math.random() * .8); }
  hiss(d) { if (!this.ctx || this.throttle('hiss', 90)) return; const a = this.att(d); this.noise(.35, 'bandpass', 1800, 500, 1.2, .25 * a); this.tone('sawtooth', 160, 90, .2, .05 * a); }
  blink() { this.tone('sine', 300, 1900, .25, .25); this.tone('triangle', 900, 3600, .3, .08, .01, undefined, .05); this.noise(.3, 'bandpass', 800, 4000, 2, .2); }
  whoosh(g = 1) { this.noise(.6, 'bandpass', 300, 2000, 1.3, .4 * g); }
  repair(n) {
    if (!this.ctx) return;
    const notes = [72, 76, 79, 84, 88];
    notes.forEach((m, i) => { this.tone('sine', mtof(m), mtof(m), .9, .14, .02, undefined, i * .09); this.tone('triangle', mtof(m + 12), mtof(m + 12), .5, .04, .02, this.verb, i * .09); });
    this.noise(1.2, 'bandpass', 600, 5000, 1.5, .2, .8);
    if (n > 0) for (let i = 0; i < Math.min(10, n / 10); i++) this.noise(.06, 'bandpass', 1200 + Math.random() * 1500, 600, 4, .08, .002, undefined, .5 + Math.random() * 1.2);
  }
  wind(l) { if (this.ctx) this.windG.gain.setTargetAtTime(l * .7, this.ctx.currentTime, .15); }
  drone(l) { if (this.ctx) this.droneG.gain.setTargetAtTime(l * .45, this.ctx.currentTime, .15); }
  step() { if (!this.ctx || this.throttle('step', 250)) return; this.noise(.07, 'lowpass', 900, 200, .7, .05); }

  // ---- 環境音：白天鳥叫、夜晚蟲鳴 ----
  ambTick() {
    if (!this.ctx || !this.sfxOn) return;
    if (!this.night) {
      if (Math.random() < .12) {
        const f = 2600 + Math.random() * 1800, n = 2 + Math.floor(Math.random() * 4);
        for (let i = 0; i < n; i++) { this.tone('sine', f * (1 + Math.random() * .1), f * (1.2 + Math.random() * .3), .09, .035, .01, this.amb, i * .13); }
      }
    } else if (Math.random() < .5) {
      const f = 4300 + Math.random() * 500;
      for (let i = 0; i < 3; i++) this.tone('sine', f, f, .035, .018, .004, this.amb, i * .06);
    }
  }

  // ---- 背景音樂：D 多利安，6/8 拍，魯特琴分解和弦 + 長笛 ----
  startMusic() {
    const c = this.ctx;
    const E = 60 / 100 / 2;   // 一個八分音符
    const bass = [50, 48, 46, 48, 50, 53, 48, 50];
    const arp = [0, 7, 12, 15, 12, 7];
    const third = [3, 4, 4, 4, 3, 4, 4, 3];
    const mel = [
      [[69, 2], [74, 3], [76, 1]], [[77, 2], [76, 2], [72, 2]], [[74, 3], [72, 1], [70, 2]], [[72, 4], [0, 2]],
      [[69, 2], [74, 2], [77, 2]], [[81, 3], [79, 1], [77, 2]], [[76, 2], [72, 2], [76, 2]], [[74, 6]],
      [[0, 2], [81, 2], [79, 2]], [[77, 2], [79, 1], [77, 1], [76, 2]], [[74, 2], [72, 2], [70, 2]], [[72, 3], [74, 1], [76, 2]],
      [[77, 2], [76, 2], [74, 2]], [[76, 2], [72, 2], [69, 2]], [[70, 2], [72, 2], [73, 2]], [[74, 6]],
    ];
    let bar = 0, next = c.currentTime + .3;
    const sched = () => {
      while (next < c.currentTime + .6) {
        const bi = bar % 8, ph = (bar - 8) % 16;
        for (let i = 0; i < 6; i++) {
          let m = bass[bi] + arp[i]; if (arp[i] === 15) m = bass[bi] + 12 + third[bi];
          this.lute(mtof(m), next + i * E, i === 0 ? .2 : .12);
        }
        if (bar % 2 === 0) this.drum(next, .25); this.drum(next + E * 3, .12);
        let t = next;
        if (bar >= 8) for (const [m, d] of mel[ph]) { if (m) this.flute(mtof(m), t, d * E); t += d * E; }
        next += E * 6; bar++;
        if (bar >= 8 + 32) bar = 8;   // 前奏一輪後循環
      }
    };
    this.musTimer = setInterval(sched, 120); sched();
  }
  lute(f, t, g) {
    const c = this.ctx, o1 = c.createOscillator(), o2 = c.createOscillator(), fl = c.createBiquadFilter(), gn = c.createGain();
    o1.type = 'triangle'; o2.type = 'square'; o1.frequency.value = f; o2.frequency.value = f * 1.003;
    const g2 = c.createGain(); g2.gain.value = .25;
    fl.type = 'lowpass'; fl.frequency.setValueAtTime(3200, t); fl.frequency.exponentialRampToValueAtTime(500, t + .5);
    gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + .004); gn.gain.exponentialRampToValueAtTime(.0001, t + 1.1);
    o1.connect(fl); o2.connect(g2); g2.connect(fl); fl.connect(gn); gn.connect(this.mus); gn.connect(this.verb);
    o1.start(t); o2.start(t); o1.stop(t + 1.2); o2.stop(t + 1.2);
  }
  flute(f, t, d) {
    const c = this.ctx, o = c.createOscillator(), v = c.createOscillator(), vg = c.createGain(), gn = c.createGain();
    o.type = 'sine'; o.frequency.value = f; v.frequency.value = 5; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .006, t + Math.min(.4, d));
    v.connect(vg); vg.connect(o.frequency);
    const g = .22;
    gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + .07); gn.gain.setValueAtTime(g * .85, t + Math.max(.08, d - .08)); gn.gain.exponentialRampToValueAtTime(.0001, t + d + .12);
    o.connect(gn); gn.connect(this.mus); gn.connect(this.verb);
    o.start(t); v.start(t); o.stop(t + d + .2); v.stop(t + d + .2);
    const s = c.createBufferSource(); s.buffer = this.noiseBuf; const bf = c.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = f * 2; bf.Q.value = 3;
    const ng = c.createGain(); ng.gain.setValueAtTime(.0001, t); ng.gain.exponentialRampToValueAtTime(.05, t + .05); ng.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(bf); bf.connect(ng); ng.connect(this.mus); s.start(t, Math.random()); s.stop(t + d + .1);
  }
  drum(t, g) {
    const c = this.ctx, o = c.createOscillator(), gn = c.createGain();
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(55, t + .18);
    gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + .005); gn.gain.exponentialRampToValueAtTime(.0001, t + .3);
    o.connect(gn); gn.connect(this.mus); o.start(t); o.stop(t + .35);
  }
}
