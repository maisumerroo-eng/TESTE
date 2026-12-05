"""Mixagem do reel Fisio Aquática: narração em blocos + trilha com ducking + SFX de água."""
import numpy as np, subprocess, sys, os

A = sys.argv[1]  # pasta audio
OUT = sys.argv[2]
SR = 48000; T = 30.0; N = int(T * SR)


def load(path, ss=0.0, dur=None):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(ss)] + (['-t', str(dur)] if dur else []) + ['-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    x = np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32)
    return x.reshape(-1, 2).copy()


def place(buf, x, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(x))
    if j > i: buf[i:j] += x[:j - i] * g


def fade(x, fi=0.01, fo=0.01):
    n = len(x); a = np.ones(n, np.float32)
    k = int(fi * SR); a[:k] = np.linspace(0, 1, k); k = int(fo * SR); a[n - k:] = np.linspace(1, 0, k)
    return x * a[:, None]


narr = load(os.path.join(A, 'narracao_betina.mp3'))
cuts = [0, 3.425, 8.255, 11.215, 13.245, 16.865, 18.415, 20.615, 22.225, len(narr) / SR]
starts = [0.5, 4.225, 8.915, 12.335, 14.785, 19.685, 22.035, 24.555, 26.265]
voice = np.zeros((N, 2), np.float32)
for k in range(9):
    seg = narr[int(cuts[k] * SR):int(cuts[k + 1] * SR)]
    place(voice, fade(seg, 0.008, 0.02), starts[k])

# trilha: trecho final da faixa (termina natural)
mus = load(os.path.join(A, 'musica_hopeful.mp3'), 66.0, T)
mus = np.pad(mus, ((0, max(0, N - len(mus))), (0, 0)))[:N]
env = np.abs(voice).mean(1)
k = int(0.25 * SR); env = np.convolve(env, np.ones(k) / k, 'same')
duck = 1 - 0.62 * np.clip(env / 0.03, 0, 1)
k = int(0.15 * SR); duck = np.convolve(duck, np.ones(k) / k, 'same')
g = np.ones(N, np.float32); g[:int(0.4 * SR)] = np.linspace(0.3, 1, int(0.4 * SR))
g[N - int(1.4 * SR):] = np.linspace(1, 0, int(1.4 * SR))
mus = mus * (duck * g)[:, None] * 1.25

sfx = np.zeros((N, 2), np.float32)
gota = load(os.path.join(A, 'sfx_gota.mp3')); sub = load(os.path.join(A, 'sfx_submerge.mp3'))
w1 = load(os.path.join(A, 'sfx_wave1.mp3')); w2 = load(os.path.join(A, 'sfx_wave2.mp3'))
bub = load(os.path.join(A, 'sfx_bubbly.mp3'), 0, 2.5)
place(sfx, gota, 0.0, 0.9)
place(sfx, fade(w2, 0.3, 0.6), 1.6, 0.45)  # mergulho no reflexo (portal)
place(sfx, fade(w2, 0.3, 0.6), 18.0, 0.4)  # portal piscina -> Pilates
for i, t in enumerate([4.2, 8.8, 12.2, 19.6, 22.0]):  # transições de ondulação
    place(sfx, fade(w1 if i % 2 == 0 else w2[:int(2.6 * SR)], 0.01, 0.4), t - 0.45, 0.55)
place(sfx, gota[: int(1.5 * SR)], 13.0, 0.5)       # splash na piscina
place(sfx, fade(sub[:int(4 * SR)], 0.05, 0.8), 15.3, 0.8)  # mergulho
place(sfx, fade(bub, 0.01, 0.5), 24.45, 0.6)       # montagem
place(sfx, fade(sub[int(1 * SR):int(4.5 * SR)], 0.2, 1.0), 26.0, 0.45)  # fecho subaquático

mix = voice * 1.0 + mus * 0.5225 + sfx  # trilha -5%
tmp = OUT + '.raw.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', tmp], input=mix.astype(np.float32).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.0:LRA=9', '-ar', str(SR), OUT])
os.remove(tmp)
print('ok', OUT)
