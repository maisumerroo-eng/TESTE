"""Mixagem do vídeo 3D de ondas de choque: narração + trilha (ducking) + SFX sincronizados."""
import numpy as np, subprocess, sys, os
A = sys.argv[1]; OUT = sys.argv[2]
SR = 48000; T = 45.0; N = int(T * SR)


def load(p, ss=0.0, dur=None):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(ss)] + (['-t', str(dur)] if dur else []) + ['-i', os.path.join(A, p), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).copy()


def place(buf, x, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(x))
    if j > i: buf[i:j] += x[:j - i] * g


def fade(x, fi=.01, fo=.05):
    n = len(x); a = np.ones(n, np.float32); k = int(fi * SR); a[:k] = np.linspace(0, 1, k); k = int(fo * SR); a[n - k:] = np.linspace(1, 0, k); return x * a[:, None]


voice = np.zeros((N, 2), np.float32); place(voice, load('narracao_luiz.wav'), 0.0)
mus = load('musica_pizzicato.mp3', 0, T); mus = np.pad(mus, ((0, max(0, N - len(mus))), (0, 0)))[:N]
env = np.abs(voice).mean(1); k = int(.25 * SR); env = np.convolve(env, np.ones(k) / k, 'same')
duck = 1 - .55 * np.clip(env / .03, 0, 1); k = int(.15 * SR); duck = np.convolve(duck, np.ones(k) / k, 'same')
g = np.ones(N, np.float32); g[N - int(1.2 * SR):] = np.linspace(1, 0, int(1.2 * SR))
mus = mus * (duck * g)[:, None]

sfx = np.zeros((N, 2), np.float32)
pop, ding, dev, wh, party = load('sfx_pop.mp3', 0, .45), load('sfx_ding.mp3'), load('sfx_device.mp3'), load('sfx_whoosh.mp3'), load('sfx_party.mp3')
for t in [2.2, 4.3, 5.3, 6.65, 8.35, 10.65, 12.75, 14.7, 34.8, 38.7, 41.7]: place(sfx, wh, t - .18, .5)
place(sfx, wh, 18.95, .8)  # mergulho no raio-X
for t in [0.0, 3.0, 6.8, 8.5, 10.7, 12.8, 14.8, 19.3, 23.0, 26.9, 30.4, 32.6, 34.9, 38.7, 41.7]: place(sfx, fade(pop), t, .55)
for t in [4.5, 5.05, 5.6, 19.4, 21.0, 24.2, 27.3, 33.0]: place(sfx, fade(pop), t, .35)
for t in [22.7, 26.4, 29.9, 32.2, 34.4]: place(sfx, ding, t, .6)
for i in range(6): place(sfx, ding, 35.4 + i * .38, .22)
place(sfx, fade(dev[:int(3.7 * SR)], .05, .2), 15.2, .55)
place(sfx, fade(dev[int(4 * SR):int(7.8 * SR)], .1, .4), 19.2, .25)
place(sfx, fade(dev[int(8 * SR):int(10.2 * SR)], .1, .3), 32.6, .3)
place(sfx, fade(party, .01, .8), 38.75, .35); place(sfx, fade(party, .01, 1.0), 41.75, .4)

mix = voice + mus * .32 + sfx
tmp = OUT + '.raw.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', tmp], input=mix.astype(np.float32).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.0:LRA=9', '-ar', str(SR), OUT]); os.remove(tmp)
print('ok', OUT)
