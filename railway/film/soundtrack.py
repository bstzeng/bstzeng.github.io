# 紙上縱貫線：原創配樂與音效（numpy 即時合成，不使用外部素材）
# 用法：python3 synth.py timeline.json out_dir
import json, sys, wave, math
import numpy as np

SR = 48000
DUR = 90.0
N = int(SR * DUR)
rng = np.random.default_rng(31)
tl = json.load(open(sys.argv[1]))
OUT = sys.argv[2]
entries, rises, plane0 = tl['entries'], tl['riseTimes'], tl['planeStart']

def stereo():
    return np.zeros((N, 2), np.float64)

def put(buf, t0, sig, pan=0.0, gain=1.0):
    i0 = int(t0 * SR)
    if i0 >= N: return
    if i0 < 0: sig = sig[-i0:]; i0 = 0
    n = min(len(sig), N - i0)
    l, r = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
    buf[i0:i0 + n, 0] += sig[:n] * gain * l * 1.414
    buf[i0:i0 + n, 1] += sig[:n] * gain * r * 1.414

def env_adsr(n, a, d, s, r, sus_len=None):
    a, d, r = int(a * SR), int(d * SR), int(r * SR)
    sus = max(0, n - a - d - r)
    e = np.concatenate([np.linspace(0, 1, max(1, a)), np.linspace(1, s, max(1, d)), np.full(sus, s), np.linspace(s, 0, max(1, r))])
    return e[:n] if len(e) >= n else np.pad(e, (0, n - len(e)))

def lowpass(x, fc, order=2):
    # 零相位頻域低通（Butterworth 振幅響應）
    n = len(x); X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** (2 * order)), n)

def bandnoise(n, lo, hi):
    x = rng.standard_normal(n); X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR)
    H = (1 / np.sqrt(1 + (f / hi) ** 4)) * (1 - 1 / np.sqrt(1 + (f / max(lo, 1)) ** 4))
    y = np.fft.irfft(X * H, n); return y / (np.std(y) + 1e-9) * 0.5

def note_freq(m): return 440.0 * 2 ** ((m - 69) / 12)

# ------------------------------------------------------------------ 配樂
music = stereo()
BPM = 96; BEAT = 60 / BPM; BAR = BEAT * 4
def pluck(f, dur=1.6, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for h in range(1, 9):
        amp = (1 / h) * (0.9 ** h)
        s += amp * np.sin(2 * math.pi * f * h * t + h * 0.3) * np.exp(-t * (2.2 + h * 1.6 / bright))
    s *= np.minimum(1, t / 0.004)
    return s * 0.5
def lead(f, dur, vib=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    v = 1 + 0.006 * vib * np.sin(2 * math.pi * 5.2 * t) * np.minimum(1, t / 0.35)
    ph = 2 * math.pi * f * np.cumsum(v) / SR
    s = np.sin(ph) + 0.28 * np.sin(2 * ph) + 0.1 * np.sin(3 * ph)
    s += 0.04 * rng.standard_normal(n) * np.exp(-t * 6)       # 起音的氣聲
    return s * env_adsr(n, 0.07, 0.15, 0.8, 0.18) * 0.34
def bass(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * math.pi * f * t) + 0.5 * np.sin(4 * math.pi * f * t) + 0.2 * np.sin(6 * math.pi * f * t)) * np.exp(-t * 3.0) * np.minimum(1, t / 0.008) * 0.5
def block(dur=0.12, f=1250):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * math.pi * f * t) * np.exp(-t * 55) + 0.3 * rng.standard_normal(n) * np.exp(-t * 90)) * 0.35

C4 = 60
chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]       # C Am F G
roots = [48, 45, 41, 43]
# 五聲音階旋律（C 宮）：每小節 8 個八分音符位置，0 表示休止，數字為 MIDI
melA = [[72, 0, 74, 76, 79, 0, 76, 74], [72, 0, 69, 0, 72, 74, 72, 0], [69, 0, 72, 74, 76, 0, 74, 72], [74, 0, 0, 76, 74, 72, 74, 0],
        [76, 0, 79, 81, 79, 0, 76, 74], [72, 0, 74, 0, 76, 79, 76, 0], [74, 0, 72, 69, 67, 0, 69, 72], [72, 0, 0, 0, 0, 0, 0, 0]]
melB = [[79, 0, 81, 84, 81, 79, 76, 0], [76, 0, 79, 81, 79, 76, 74, 0], [72, 74, 76, 79, 76, 0, 74, 72], [74, 0, 76, 79, 74, 0, 0, 0],
        [81, 0, 79, 76, 79, 81, 84, 0], [84, 0, 81, 79, 76, 79, 81, 0], [79, 0, 76, 74, 72, 74, 76, 0], [72, 0, 0, 0, 72, 0, 0, 0]]
nbars = int(DUR / BAR) + 1
for b in range(nbars):
    t0 = b * BAR
    ch = chords[(b // 2) % 4] if b >= 0 else chords[0]
    ci = (b // 2) % 4
    # 撥弦分解和弦（全曲）
    pat = [0, 1, 2, 1, 0, 2, 1, 2]
    for k, p in enumerate(pat):
        put(music, t0 + k * BEAT / 2, pluck(note_freq(ch[p]), 1.4, 1.0 + (k == 0) * 0.5), pan=-0.35 + 0.1 * (k % 2), gain=0.55 if b < 3 else 0.45)
    if b >= 1: put(music, t0, bass(note_freq(roots[ci] + 12), BAR * 0.9), gain=0.45); put(music, t0 + 2 * BEAT, bass(note_freq(roots[ci] + 19), BAR * 0.45), gain=0.25)
    if b >= 3:
        put(music, t0 + BEAT, block(), pan=0.4, gain=0.45); put(music, t0 + 3 * BEAT, block(f=1050), pan=0.4, gain=0.45)
        if b >= 11: put(music, t0 + 3.5 * BEAT, block(0.08, 1500), pan=0.5, gain=0.25)
    # 旋律：第 4 小節起 A 段，第 16 小節起 B 段，第 28 小節回到 A
    sec = None
    if 3 <= b < 15: sec, mb = melA, (b - 3) % 8
    elif 15 <= b < 27: sec, mb = melB, (b - 15) % 8
    elif 27 <= b < 36: sec, mb = melA, (b - 27) % 8
    if sec:
        row = sec[mb]
        for k, m in enumerate(row):
            if not m: continue
            L = 1
            while k + L < 8 and row[k + L] == 0 and L < 3: L += 1
            put(music, t0 + k * BEAT / 2, lead(note_freq(m), L * BEAT / 2 + 0.05, 1.0), pan=0.15, gain=0.85 if 15 <= b < 27 else 0.75)
# 結尾淡出
fade = np.ones(N); i0 = int(85.5 * SR); fade[i0:] = np.linspace(1, 0, N - i0) ** 1.6
music *= fade[:, None]
# 簡單殘響（多重延遲）
rev = np.zeros_like(music)
for d, g in [(0.031, 0.35), (0.047, 0.3), (0.071, 0.25), (0.113, 0.2), (0.173, 0.14)]:
    k = int(d * SR); rev[k:] += music[:-k] * g
music += lowpass(rev[:, 0], 3500)[:, None] * 0.6

# ------------------------------------------------------------------ 火車（與畫面同一條速度曲線）
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
V = tl.get('V', 7.25)
tt = np.arange(N) / SR
speed = V * sm(0.9, 3.4, tt) * (1 - sm(84.5, 88.8, tt))
dist = np.cumsum(speed) / SR
fx = stereo()
# 汽門：每轉 4 次（動輪周長 2π·0.98）
chuff_d = 2 * math.pi * 0.98 / 4
nexts = chuff_d
chuff_times = []
for i in range(0, N, 48):
    if dist[i] >= nexts: chuff_times.append((i / SR, speed[i])); nexts += chuff_d
for k, (t0, sp) in enumerate(chuff_times):
    n = int(0.16 * SR); t = np.arange(n) / SR
    s = bandnoise(n, 250, 1600) * np.exp(-t * 26) * (1.0 if k % 4 == 0 else 0.7)
    put(fx, t0, s, pan=0.1, gain=0.55 * min(1, 0.25 + sp / V))
# 鋼軌接縫：每 12 單位一個接縫，每節車兩組轉向架
joint = 12.0; axles = [0, -4.4, -10.6 - 0.9 - 2.3, -10.6 - 0.9 - 12.6 + 2.3]
for c in range(3):
    base = -(10.6 + 0.9) - c * (12.6 + 0.9)
    axles += [base - 2.3, base - 12.6 + 2.3]
clicks = []
for ax in axles:
    pos = dist + ax
    jj = np.floor(pos / joint)
    idx = np.nonzero(np.diff(jj) > 0)[0]
    clicks += [i / SR for i in idx]
for t0 in clicks:
    n = int(0.05 * SR); t = np.arange(n) / SR
    s = (np.sin(2 * math.pi * 2100 * t) * 0.3 + bandnoise(n, 1500, 5000)) * np.exp(-t * 90)
    put(fx, t0, s, pan=-0.1, gain=0.18)
# 汽笛：開頭與結尾
def whistle(dur=1.6):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * math.pi * f * t * (1 + 0.004 * np.sin(2 * math.pi * 4 * t))) for f in (466, 587, 698)) / 3
    s += 0.25 * bandnoise(n, 400, 3000)
    return s * env_adsr(n, 0.08, 0.2, 0.85, 0.35)
put(fx, 0.35, whistle(1.7), pan=0.15, gain=0.6)
put(fx, 87.3, whistle(2.0), pan=0.0, gain=0.55)
# 紙張立起：每次摺立一聲輕柔的紙聲（太密集時合併）
last = -1
for t0 in sorted(rises):
    if t0 - last < 0.11: continue
    last = t0
    n = int(0.14 * SR); t = np.arange(n) / SR
    s = bandnoise(n, 180, 1300) * (np.minimum(1, t / 0.012) * np.exp(-t * 28))
    put(fx, t0 + 0.05, s, pan=float(rng.uniform(-0.6, 0.6)), gain=0.32)
# 飛機起飛（桃園）
if plane0:
    d = 11.0; n = int(d * SR); t = np.arange(n) / SR
    k = np.clip(t / 5.0, 0, 1) * np.clip((d - t) / 4.0, 0, 1)
    roar = lowpass(rng.standard_normal(n), 900) * (0.4 + 0.6 * np.clip(t / 4, 0, 1))
    whine_f = 700 + 900 * np.clip(t / 6, 0, 1)
    whine = 0.12 * np.sin(2 * math.pi * np.cumsum(whine_f) / SR)
    s = (roar * 2.2 + whine) * k
    pan = np.clip(-0.2 + t / d * 1.0, -1, 1)
    i0 = int(plane0 * SR); m = min(n, N - i0)
    l, r = np.cos((pan + 1) * math.pi / 4), np.sin((pan + 1) * math.pi / 4)
    fx[i0:i0 + m, 0] += s[:m] * l[:m] * 0.9; fx[i0:i0 + m, 1] += s[:m] * r[:m] * 0.9

# ------------------------------------------------------------------ 環境音
amb = stereo()
def window(t0, t1, ramp=1.5):
    w = np.clip((tt - t0) / ramp, 0, 1) * np.clip((t1 - tt) / ramp, 0, 1); return w
# 鄉間：桃園到臺南（鳥叫＋蟬鳴）
rural = window(entries[2], entries[9] + 6)
cic = bandnoise(N, 4200, 7000) * (0.5 + 0.5 * np.sin(2 * math.pi * 0.35 * tt) ** 2) * (0.6 + 0.4 * np.sin(2 * math.pi * 23 * tt))
amb[:, 0] += cic * rural * 0.05; amb[:, 1] += np.roll(cic, 2400) * rural * 0.05
t0 = entries[2]
while t0 < entries[9] + 6:
    t0 += rng.uniform(0.8, 2.2)
    f = rng.uniform(2600, 4200); nchirp = rng.integers(2, 5)
    for j in range(nchirp):
        n = int(0.09 * SR); t = np.arange(n) / SR
        s = np.sin(2 * math.pi * np.cumsum(f * (1 + 0.35 * t / 0.09)) / SR) * np.sin(math.pi * t / 0.09)
        put(amb, t0 + j * 0.13, s, pan=float(rng.uniform(-0.8, 0.8)), gain=0.09)
# 城市：臺北、臺中的輕微環境底噪
city = window(0, entries[2], 1.0) + window(entries[5], entries[6], 1.5)
hum = lowpass(rng.standard_normal(N), 500) * 0.35
amb[:, 0] += hum * city * 0.12; amb[:, 1] += np.roll(hum, 1200) * city * 0.12
# 高雄港：海浪、海鷗、船笛
harbor = window(entries[10], 95, 2.0)
wav = lowpass(rng.standard_normal(N), 700) * (0.55 + 0.45 * np.sin(2 * math.pi * 0.18 * tt) ** 2)
amb[:, 0] += wav * harbor * 0.35; amb[:, 1] += np.roll(wav, 3000) * harbor * 0.35
for k in range(7):
    t0 = entries[10] + 0.8 + k * 1.6 + rng.uniform(0, 0.8)
    n = int(0.5 * SR); t = np.arange(n) / SR
    f = 1700 - 700 * t / 0.5 + 120 * np.sin(2 * math.pi * 9 * t)
    s = np.sin(2 * math.pi * np.cumsum(f) / SR) * np.sin(math.pi * t / 0.5) ** 1.5
    put(amb, t0, s, pan=float(rng.uniform(-0.8, 0.8)), gain=0.1)
n = int(2.6 * SR); t = np.arange(n) / SR
horn = (np.sin(2 * math.pi * 110 * t) + 0.6 * np.sin(2 * math.pi * 165 * t) + 0.3 * np.sin(2 * math.pi * 220 * t)) * env_adsr(n, 0.15, 0.2, 0.85, 0.6)
put(amb, entries[10] + 4.5, horn, pan=-0.5, gain=0.22)

# ------------------------------------------------------------------ 混音（音樂主導）
music = music - lowpass(music[:, 0], 70)[:, None] * 0.0
mix = music * 0.9 + fx * 0.9 + amb * 1.0
# 最後 1.2 秒整體淡出
tail = np.ones(N); j0 = int(88.8 * SR); tail[j0:] = np.linspace(1, 0, N - j0); mix *= tail[:, None]
mix /= max(1e-9, np.max(np.abs(mix))) / 0.9
def wr(path, x):
    x = np.clip(x, -1, 1); d = (x * 32767).astype(np.int16)
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
wr(f'{OUT}/mix.wav', mix)
wr(f'{OUT}/music.wav', music / max(1e-9, np.max(np.abs(music))) * 0.9)
print('ok', len(chuff_times), 'chuffs', len(clicks), 'clacks', len(rises), 'rises')
