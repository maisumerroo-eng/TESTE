#!/usr/bin/env python3
"""Trilha + SFX + narracao do Fator v4 (REGRA DOPAMINA). Sem custo: trilha e parte dos SFX sintetizados.
Uso: python3 audio_mix.py  -> gera assets/audio/mix.wav (19,5 s, 48 kHz) com ducking da trilha sob a voz.
Tempos batem com o objeto T do fator-v4.html."""
import numpy as np, subprocess, wave
SR = 48000; DUR = 19.5; N = int(SR * DUR)
rng = np.random.default_rng(7)

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def env(n, a=.002, d=.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def put(buf, x, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(x))
    if i < N: buf[i:j] += x[:j - i] * g

T = np.arange(int(SR * 2)) / SR
# ---------- instrumentos ----------
def kick():  n = int(.35*SR); t = T[:n]; f = 50 + 120*np.exp(-t/.03); return np.sin(2*np.pi*np.cumsum(f)/SR) * env(n, .001, .12)
def clap():  n = int(.25*SR); return rng.normal(0, 1, n) * env(n, .001, .05) * .6
def hat():   n = int(.06*SR); x = rng.normal(0, 1, n); x = np.diff(x, prepend=0); return x * env(n, .0005, .015) * .25
def pluck(f, d=.22):
    n = int(.4*SR); t = T[:n]; x = sum(np.sin(2*np.pi*f*k*t)/k for k in (1, 2, 3)) ; return x * env(n, .003, d) * .22
def bass(f, l):
    n = int(l*SR); t = T[:n]; x = np.tanh(2.5*np.sin(2*np.pi*f*t)); return x * np.minimum(1, t/.01) * np.exp(-t/.5) * .35
def riser(l):
    n = int(l*SR); t = np.arange(n)/SR; x = rng.normal(0, 1, n); f = np.linspace(0, 1, n)
    x = np.convolve(x, np.ones(8)/8, 'same'); return x * f**2 * .35 + np.sin(2*np.pi*np.cumsum(200+1800*f**2)/SR) * f**2 * .12
def impact():
    n = int(1.6*SR); t = T[:n]; f = 40 + 90*np.exp(-t/.05)
    return (np.sin(2*np.pi*np.cumsum(f)/SR) * env(n, .001, .45) + rng.normal(0, 1, n) * env(n, .001, .08) * .5) * .9
def pop(f=900):
    n = int(.12*SR); t = T[:n]; fr = f*(1+2*np.exp(-t/.01)); return np.sin(2*np.pi*np.cumsum(fr)/SR) * env(n, .001, .03) * .5
def tick(f):
    n = int(.08*SR); t = T[:n]; return np.sin(2*np.pi*f*t) * env(n, .0005, .02) * .35
def ding():
    n = int(1.4*SR); t = T[:n]; x = sum(np.sin(2*np.pi*f*t)*a for f, a in ((1318.5, .5), (1975.5, .35), (2637, .2)))
    x2 = np.zeros(n); d = int(.09*SR); x2[d:] = (np.sin(2*np.pi*1760*t)*.4 + np.sin(2*np.pi*2637*t)*.25)[:n-d]
    return (x * env(n, .002, .35) + x2 * env(n, .002, .4)) * .45
def sparkle(l=1.0):
    out = np.zeros(int(l*SR))
    for k in range(14): put_local(out, tick(2000 + 3000*rng.random()) * .5, k * l / 16)
    return out
def put_local(b, x, t):
    i = int(t*SR); j = min(len(b), i+len(x)); b[i:j] += x[:j-i]

# ---------- sons reais do ElevenLabs substituem os sintetizados quando existem ----------
import os
def opt(n): return load(f'assets/audio/{n}') if os.path.exists(f'assets/audio/{n}') else None
_R, _I, _P, _D = opt('sfx_riser.mp3'), opt('sfx_impact.mp3'), opt('sfx_pop.mp3'), opt('sfx_ding.mp3')
_riser, _impact, _pop, _ding = riser, impact, pop, ding
if _R is not None: riser = lambda l: _R[-int(l*SR):] * 1.2   # usa o fim do riser, que termina no corte
if _I is not None: impact = lambda: _I * 1.1
if _P is not None: pop = lambda f=900: _P * (.9 if f < 1000 else .7)
if _D is not None: ding = lambda: _D * 1.2

# ---------- trilha 120 BPM (beat .5 s), drop em 2.9 s ----------
mus = np.zeros(N); beat = .5
chords = [(110, [440, 523.25, 659.25]), (87.31, [349.23, 440, 523.25]), (130.81, [392, 523.25, 659.25]), (98, [392, 493.88, 587.33])]
for b in range(int(DUR/beat)):
    t = b*beat; bar = b // 4; root, notes = chords[bar % 4]
    full = t >= 2.9 and not (16.2 <= t < 16.7)
    put(mus, hat(), t + beat/2, 1)
    if t < 2.9: put(mus, kick(), t, .7 if b % 2 == 0 else 0); put(mus, pluck(notes[b % 3]*2, .12), t, .8)
    if full:
        put(mus, kick(), t); put(mus, hat(), t)
        if b % 2: put(mus, clap(), t)
        put(mus, bass(root, beat*.95), t)
        for k, f in enumerate([notes[0], notes[2], notes[1], notes[2]]): put(mus, pluck(f*2), t + k*beat/4, .9)
mus *= .55
MUS = opt('musica.mp3')
if MUS is not None:  # trilha do ElevenLabs: termina ~16,5 s; estende repetindo os ultimos 4 s energicos (12-16 s) com crossfade
    a, b, xf = int(12*SR), int(16*SR), int(.05*SR)
    loop = MUS[a:b].copy(); head = MUS[:b].copy()
    head[-xf:] = head[-xf:]*np.linspace(1, 0, xf) + loop[:xf]*np.linspace(0, 1, xf)
    ext = np.concatenate([head, loop[xf:], loop])
    mus = np.pad(ext, (0, max(0, N-len(ext))))[:N] * .6

# ---------- SFX nos tempos do HTML ----------
sfx = np.zeros(N)
click = load('assets/audio/sfx_click.mp3'); whoosh = load('assets/audio/sfx_whoosh.mp3')
put(sfx, impact(), 0.0, .8); put(sfx, whoosh, 0.05, .6)                 # gancho no 1o quadro
put(sfx, riser(.6), 1.95, 1); put(sfx, whoosh, 2.45, 1.1)                 # faixa da marca
put(sfx, impact(), 2.82, .9)                                              # fundo vira navy + logo fantasma
put(sfx, whoosh, 3.85, .8); put(sfx, pop(700), 4.45, .8)                  # simbolo -> celular
put(sfx, pop(1100), 5.0, .5); put(sfx, click, 5.95, .9)                   # botao pulsa / clique
put(sfx, riser(1.0), 6.3, .9); put(sfx, whoosh, 7.2, 1.0); put(sfx, pop(500), 7.32, .9)  # camera entra no botao -> agenda
clicks = [8.1 + i*.36 for i in range(8)]
for i, c in enumerate(clicks):
    put(sfx, click, c - .02, 1.0); put(sfx, tick(880 * 2**(i/12*2)), c + .03, 1.0)  # cada clique: click + tick subindo de tom
put(sfx, pop(1000), 8.1, .7)                                              # toast
put(sfx, riser(.5), 10.9, .7); put(sfx, ding(), 11.4, 1.1); put(sfx, sparkle(), 11.55, .8)  # check
put(sfx, whoosh, 12.45, 1.0); put(sfx, impact(), 12.6, .5)                # circulo abre a foto lotada
put(sfx, riser(.5), 13.9, .8); put(sfx, whoosh, 14.35, 1.1); put(sfx, impact(), 14.85, .8)  # cor sobe + promessa
put(sfx, whoosh, 16.35, 1.0); put(sfx, impact(), 16.8, 1.0); put(sfx, sparkle(1.2), 16.9, .9)  # logo
for k in range(5): put(sfx, tick(1500 + k*150), 16.95 + k*.06, .6)        # letras FATOR
put(sfx, pop(1200), 17.85, .7); put(sfx, pop(900), 18.2, .6)              # url / CTA

# ---------- narracao (ja sincronizada) + ducking ----------
voz = load('assets/audio/narracao_sync.wav')
voz = np.pad(voz, (0, max(0, N-len(voz))))[:N]
e = np.convolve(np.abs(voz), np.ones(int(.05*SR))/(.05*SR), 'same'); duck = 1 - .65*np.clip(e/ (e.max()*.15 + 1e-9), 0, 1)
duck = np.convolve(duck, np.ones(int(.08*SR))/(.08*SR), 'same')
mix = mus*duck + sfx*.55 + voz*1.0
fade = np.ones(N); fl = int(.3*SR); fade[-fl:] = np.linspace(1, 0, fl); mix *= fade
mix = np.tanh(mix*1.2) / np.tanh(1.2)
with wave.open('assets/audio/mix.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1)*32000).astype(np.int16).tobytes())
print('ok mix.wav')
