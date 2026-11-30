// 天氣音效：雨聲、風聲、雷聲、鳥叫、蟲鳴（Web Audio 即時合成）
export class WAudio {
  constructor() { this.ctx = null; this.on = false; }
  init() {
    if (this.ctx) { this.ctx.resume?.(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.gain.value = 0; this.master.connect(c.destination);
    const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.buf = b;
    const loop = (type, f, q) => {
      const s = c.createBufferSource(); s.buffer = b; s.loop = true;
      const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
      const g = c.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(this.master); s.start(0, Math.random() * 2);
      g.fl = fl; return g;
    };
    this.rainHi = loop('highpass', 2500, .5);
    this.rainLo = loop('lowpass', 700, .5);
    this.windG = loop('bandpass', 400, .9);
    const o = c.createOscillator(), og = c.createGain(); o.frequency.value = .23; og.gain.value = 220; o.connect(og); og.connect(this.windG.fl.frequency); o.start();
    setInterval(() => this.tick(), 200);
  }
  setOn(on) { this.on = on; if (this.ctx) this.master.gain.setTargetAtTime(on ? .8 : 0, this.ctx.currentTime, .2); }
  set(rain, snow, wind, day, clear) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, r = Math.min(1, rain / 30);
    this.rainHi.gain.setTargetAtTime(r * .35 * (snow ? .15 : 1), t, .4);
    this.rainLo.gain.setTargetAtTime(r * .5 * (snow ? .1 : 1), t, .4);
    this.windG.gain.setTargetAtTime(Math.min(1, wind / 35) * .7, t, .4);
    this.windG.fl.frequency.setTargetAtTime(300 + wind * 18, t, .5);
    this.day = day; this.clear = clear;
  }
  noise(dur, type, f0, f1, g, delay = 0, att = .01) {
    const c = this.ctx, t = c.currentTime + delay, s = c.createBufferSource(); s.buffer = this.buf;
    const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const gn = c.createGain(); gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + att); gn.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(fl); fl.connect(gn); gn.connect(this.master); s.start(t, Math.random()); s.stop(t + dur + .1);
  }
  tone(f0, f1, dur, g, delay = 0) {
    const c = this.ctx, t = c.currentTime + delay, o = c.createOscillator(), gn = c.createGain();
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + .01); gn.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(gn); gn.connect(this.master); o.start(t); o.stop(t + dur + .05);
  }
  // 雷聲：依距離延遲（音速 343 m/s），越遠越悶
  thunder(meters) {
    if (!this.ctx) return;
    const delay = meters / 343, k = Math.max(.15, 1 - meters / 6000);
    if (meters < 1200) this.noise(.25, 'highpass', 3000, 1200, .7 * k, delay);
    this.noise(2.5 + meters / 1500, 'lowpass', 900 * k + 150, 60, .9 * k, delay + .05, .08);
    this.noise(1.5, 'lowpass', 300, 50, .5 * k, delay + .5, .3);
  }
  tick() {
    if (!this.ctx || !this.on) return;
    if (this.clear && this.day && Math.random() < .1) { const f = 2600 + Math.random() * 1600; for (let i = 0; i < 3; i++) this.tone(f, f * 1.25, .09, .04, i * .13); }
    if (!this.day && this.clear && Math.random() < .45) { const f = 4400 + Math.random() * 400; for (let i = 0; i < 3; i++) this.tone(f, f, .03, .02, i * .06); }
  }
}
