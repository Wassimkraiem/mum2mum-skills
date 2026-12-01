# Writes audio/music.wav, audio/sfx.wav and audio/mix.wav.
# Music: synthesized plucks at 100 BPM. Effects: the skill's own assets/sfx (code-made earshot sounds, MIT).
import glob, os, subprocess, wave
import numpy as np
SR, DUR, B = 44100, __DUR__, .6
N = int(SR * DUR)
LIB = '__SFX__'  # filled in by new.py: the skill's assets/sfx folder
rng = np.random.default_rng(3)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def add(bus, x, t, g=1., pan=0.):
    i = int(t * SR)
    if i < 0: x, i = x[-i:], 0
    x = x[:max(0, N - i)]
    bus[i:i + len(x), 0] += x * g * min(1, 1 - pan)
    bus[i:i + len(x), 1] += x * g * min(1, 1 + pan)

# ---- instruments
def pluck(m, d=1.4):  # kalimba: sine with a short inharmonic tine on top
    t = np.arange(int(d * SR)) / SR; f = hz(m)
    return (np.sin(2*np.pi*f*t) * np.exp(-3.6*t) + .28*np.sin(4*np.pi*f*t) * np.exp(-7*t) + .16*np.sin(2*np.pi*f*5.4*t) * np.exp(-30*t)) * np.minimum(1, t / .002)
def pizz(m, d=.5):
    t = np.arange(int(d * SR)) / SR; f = hz(m)
    return sum(np.sin(2*np.pi*f*k*t) / k**1.5 * np.exp(-(7 + 3*k)*t) for k in range(1, 6)) * np.minimum(1, t / .003)
def kick():
    t = np.arange(int(.28 * SR)) / SR
    return np.sin(2*np.pi*(48*t + 60/28*(1 - np.exp(-28*t)))) * np.exp(-13*t)
def shaker():
    n = np.diff(rng.standard_normal(int(.07 * SR)), prepend=0)
    return n * np.exp(-np.linspace(0, 6, len(n))) * .3
def clap():
    n = rng.standard_normal(int(.16 * SR)); n = np.convolve(n, np.ones(6) / 6, 'same'); n -= np.convolve(n, np.ones(60) / 60, 'same')
    return n * np.exp(-np.linspace(0, 7, len(n)))

# ---- music: placeholder groove, replace with the film's own
mus = np.zeros((N, 2))
CH = [(48, [60, 64, 67, 72]), (45, [57, 60, 64, 69]), (41, [57, 60, 65, 69]), (43, [59, 62, 67, 71])]
for i in range(int(DUR / B)):
    t = i * B; root, ch = CH[(i // 4) % 4]
    add(mus, kick(), t, .5 if i % 2 == 0 else .0); add(mus, pizz(root if i % 2 == 0 else root + 7), t, .34); add(mus, shaker(), t + B / 2, .1)
    if i % 2: add(mus, clap(), t, .25)
    for j in range(2): add(mus, pluck(ch[(i + j) % 4] + 12, .9), t + j * B / 2, .18, .2 * (-1) ** j)
# ---- effects
fx = np.zeros((N, 2)); cache = {}
def sfx(name):
    f = glob.glob(LIB + '**/' + name + '.wav', recursive=True); assert f, 'no sound ' + name
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f[0], '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).copy(); return x / max(1e-6, np.abs(x).max())
def hit(name, t, g, pan=0., end=False):  # the sound's peak lands on t (end: its tail ends on t)
    if name not in cache: cache[name] = sfx(name)
    x = cache[name]; add(fx, x, t - (len(x) if end else np.abs(x).argmax()) / SR, g, pan)
# ---- cues
hit('ui_pop/soft', .3, .3)
hit('drip/plink', max(.6, DUR - 2.4), .5)
# ---- one small soft room for everything, then the mix
def verb(x):
    n = int(.45 * SR); L = len(x) + n; y = x.copy()
    for c in range(2):
        ir = np.convolve(rng.standard_normal(n) * np.exp(-np.linspace(0, 7, n)), np.ones(8) / 8, 'same'); ir /= np.sqrt((ir ** 2).sum())
        y[:, c] += .13 * np.fft.irfft(np.fft.rfft(x[:, c], L) * np.fft.rfft(ir, L), L)[:len(x)]
    return y
def save(name, x):
    with wave.open('audio/' + name, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
fade = np.minimum(1, (DUR - np.arange(N) / SR) / .6)[:, None]
mus, fx = verb(mus) * fade * .8, verb(fx) * fade
vo = np.zeros((N, 2))
if os.path.exists('audio/voice.wav'):  # talking head: the voice leads, music and effects sit under it
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/voice.wav', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32)[:N]; vo[:len(x)] = x[:, None]; n = len(x)
    duck = np.where(np.arange(N) < n, .16, .7)[:, None]; duck = np.stack([np.convolve(duck[:, 0], np.ones(SR // 4) / (SR // 4), 'same')] * 2, 1)
    mus, fx = mus * duck, fx * np.maximum(duck, .45); save('vo.wav', vo)
mix = np.tanh(1.15 * (mus + fx + vo)); k = .84 / np.abs(mix).max(); mix *= k
assert len(mix) == N and .05 < np.sqrt((mix ** 2).mean()) < .35, 'mix level out of range'
save('mix.wav', mix); save('music.wav', mus * 1.1); save('sfx.wav', fx * 1.1)
