"""Mixagem do vídeo 3 (natação bebês): narração + trilha ElevenLabs (ducking) + SFX sintetizados (boom, whoosh, tick)."""
import numpy as np, subprocess, sys, os
A = sys.argv[1]; OUT = sys.argv[2]
SR = 48000; T = 27.0; N = int(T * SR)
rng = np.random.default_rng(7)


def load(p, ss=0.0, dur=None):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(ss)] + (['-t', str(dur)] if dur else []) + ['-i', os.path.join(A, p), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).copy()


def place(buf, x, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(x))
    if j > i: buf[i:j] += x[:j - i] * g


def st(x): return np.stack([x, x], 1).astype(np.float32)


def lp(x, a):  # one-pole lowpass
    y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y


def boom(d=2.2):
    t = np.arange(int(d * SR)) / SR
    f = 38 + 50 * np.exp(-t * 6)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    s += .25 * lp(rng.standard_normal(len(t)), .02) * np.exp(-t * 9)
    return st(s / np.abs(s).max())


def whoosh(d=.7):
    n = int(d * SR); t = np.arange(n) / SR
    env = np.sin(np.pi * t / d) ** 2
    x = rng.standard_normal(n); y = lp(x, .04) - lp(x, .004)
    return st(y / np.abs(y).max() * env)


def tick():
    t = np.arange(int(.12 * SR)) / SR
    s = np.sin(2 * np.pi * 1400 * t) * np.exp(-t * 45) + .5 * np.sin(2 * np.pi * 2100 * t) * np.exp(-t * 60)
    return st(s / np.abs(s).max())


voice = np.zeros((N, 2), np.float32); place(voice, load('narracao_rosana.wav'), 0.0)
R = lambda t: t
mus = load('trilha.mp3', 0, T); mus = np.pad(mus, ((0, max(0, N - len(mus))), (0, 0)))[:N]
env = np.abs(voice).mean(1); k = int(.25 * SR); env = np.convolve(env, np.ones(k) / k, 'same')
duck = 1 - .5 * np.clip(env / .03, 0, 1); k = int(.15 * SR); duck = np.convolve(duck, np.ones(k) / k, 'same')
g = np.ones(N, np.float32); g[:int(.05 * SR)] = np.linspace(0, 1, int(.05 * SR)); g[N - int(1.4 * SR):] = np.linspace(1, 0, int(1.4 * SR))
mus = mus * (duck * g)[:, None]

sfx = np.zeros((N, 2), np.float32)
B, Wh, Tk = boom(), whoosh(), tick()
place(sfx, B, 1.15, .35)         # 6 sobe da água
for t in [6.8, 9.5, 13.4, 17.5, 22.95]: place(sfx, Wh, t, .2)
for t in [3.25, 4.21, 5.81, 10.65, 11.57, 12.45, 14.45, 16.29, 20.09, 21.73, 23.25]: place(sfx, Tk, t, .1)
mix = voice + mus * .30 + sfx
tmp = OUT + '.raw.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', tmp], input=mix.astype(np.float32).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.0:LRA=9', '-ar', str(SR), OUT]); os.remove(tmp)
print('ok', OUT)
