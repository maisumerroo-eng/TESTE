"""Mixagem ortopédica v. médica: narração + trilha ElevenLabs (ducking) + SFX sintetizados (boom, whoosh, tick)."""
import numpy as np, subprocess, sys, os
A = sys.argv[1]; OUT = sys.argv[2]
SR = 48000; D = 1.8; T = 32.6; N = int(T * SR)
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


vv = load('narracao_luiz.wav'); c0, c1 = int(6.262 * SR), int(8.862 * SR); f = int(.015 * SR)
a1 = vv[:c0].copy(); a1[-f:] *= np.linspace(1, 0, f)[:, None]; a2 = vv[c1:].copy(); a2[:f] *= np.linspace(0, 1, f)[:, None]
voice = np.zeros((N, 2), np.float32); vc = np.concatenate([a1, a2]); q = int(1.44 * SR); place(voice, vc[:q], 0.0); place(voice, vc[q:], 1.44 + D)
R = lambda t: t if t < 6.26 else t - 2.6
mus = load('trilha.mp3', 0, T); mus = np.pad(mus, ((0, max(0, N - len(mus))), (0, 0)))[:N]
env = np.abs(voice).mean(1); k = int(.25 * SR); env = np.convolve(env, np.ones(k) / k, 'same')
duck = 1 - .5 * np.clip(env / .03, 0, 1); k = int(.15 * SR); duck = np.convolve(duck, np.ones(k) / k, 'same')
g = np.ones(N, np.float32); g[:int(.05 * SR)] = np.linspace(0, 1, int(.05 * SR)); g[N - int(1.4 * SR):] = np.linspace(1, 0, int(1.4 * SR))
mus = mus * (duck * g)[:, None]

sfx = np.zeros((N, 2), np.float32)
B, Wh, Tk = boom(), whoosh(), tick()
def noise_env(d, a, decay, hp=.0, lpa=.3):
    n = int(d * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = lp(x, lpa) - (lp(x, hp) if hp else 0)
    e = np.minimum(1, t / a) * np.exp(-t * decay); return st(y / np.abs(y).max() * e)
def tone(f, d, decay=8, f2=None):
    t = np.arange(int(d * SR)) / SR; ff = f if f2 is None else np.linspace(f, f2, len(t)); s = np.sin(2 * np.pi * np.cumsum(np.full(len(t), ff) if np.isscalar(ff) else ff) / SR) * np.exp(-t * decay); return st(s)
snap = noise_env(.25, .002, 30, lpa=.9)            # estalo do ligamento
thud = boom(.6)
tss = noise_env(1.5, .03, 2.2, hp=.15, lpa=.95)    # gelo: tsss
ding = tone(1320, .6, 7) + tone(1980, .6, 9) * .5
pop = tone(600, .12, 30, 900)
tap = noise_env(.08, .001, 60, lpa=.25)
stamp = boom(.5) * .8 + noise_env(.5, .001, 25, lpa=.6) * .6
rub = noise_env(3.8, .3, 0, hp=.05, lpa=.35); rub *= (0.5 + 0.5 * np.sin(2 * np.pi * 3.2 / 2 * np.arange(len(rub)) / SR) ** 2)[:, None] * .5
tt = np.arange(int(2.2 * SR)) / SR; buzz = st(np.sin(2 * np.pi * 180 * tt) * (np.sin(2 * np.pi * 8 * tt) > 0) * .4 + .2 * np.sin(2 * np.pi * 360 * tt)); buzz[-int(.2*SR):] *= np.linspace(1, 0, int(.2*SR))[:, None]
creak = st(np.sin(2 * np.pi * (90 + 20 * np.sin(2 * np.pi * .67 * np.arange(int(1.7 * SR)) / SR)) * np.arange(int(1.7 * SR)) / SR) * .3)
P = lambda b, x, t, g=1.0: place(b, x, t + D, g)
for k in range(4): place(sfx, tap, .12 + k * .27, .6)
place(sfx, thud, 1.0, .5); place(sfx, snap, 1.15, .9); place(sfx, B, 1.17, .5); place(sfx, whoosh(1.3), 1.85, .35)
P(sfx, Wh, 1.45, .25); P(sfx, Wh, 1.6, .2); P(sfx, tap, 1.98, .7); P(sfx, tss, 2.0, .45)
for i in range(14): P(sfx, Tk, 2.45 + i * .1, .08)
P(sfx, stamp, 2.8, .6)
P(sfx, Wh, 3.92, .22); [P(sfx, pop, t, .35) for t in [4.88, 5.2, 5.36]]
P(sfx, Wh, 6.2, .2); [P(sfx, tap, 6.6 + i * .63, .5) for i in range(4)]
[P(sfx, ding, t, .22) for t in [9.64, 10.4, 11.08]]; P(sfx, pop, 11.9, .3); [P(sfx, Tk, 12.1 + i * .2, .12) for i in range(3)]
P(sfx, Wh, 13.2, .2); P(sfx, rub, 13.35, .35); P(sfx, tone(700, .8, 2, 300), 14.2, .12); P(sfx, tone(400, .9, 2, 900), 14.84, .12)
[P(sfx, pop, t, .3) for t in [16.28, 17.24, 19.0]]
P(sfx, creak, 17.25, .5); P(sfx, buzz, 19.0, .25)
P(sfx, Wh, 21.3, .22)
for i in range(5): P(sfx, tap, 21.8 + i * .59, .8); P(sfx, thud, 21.8 + i * .59, .12)
P(sfx, Wh, 24.55, .3); P(sfx, thud, 25.38, .5); P(sfx, ding, 25.4, .25); P(sfx, Wh, 26.35, .25); P(sfx, pop, 26.7, .3)
mix = voice + mus * .30 + sfx
tmp = OUT + '.raw.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', tmp], input=mix.astype(np.float32).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.0:LRA=9', '-ar', str(SR), OUT]); os.remove(tmp)
print('ok', OUT)
