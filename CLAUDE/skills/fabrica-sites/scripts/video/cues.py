"""Narração -> cenas e marcas por palavra (Whisper tiny local). Uso: python3 cues.py narra.mp3 > cues.js
Cada cena: palavra que abre a cena + palavras-gatilho (primeira ocorrência dentro da cena)."""
import json, subprocess, sys, unicodedata
import numpy as np
from faster_whisper import WhisperModel
CENAS = [("olha", []), ("repara", ["olho"]), ("toda", []), ("agora", ["selo"]), ("logo", ["sinal", "prazo"]),
         ("descendo", ["vitrine", "agua", "cardapio"]), ("no", ["busca", "categorias", "nutella"]),
         ("cada", ["foto", "descricao", "peso", "quantidade", "whatsapp"]), ("e", ["rolagem", "toque"]),
         ("no", ["poster", "polegar"]), ("atencao", ["desejo", "confianca", "pedido"])]
n = lambda s: "".join(c for c in unicodedata.normalize("NFD", s.lower()) if c.isalnum() and unicodedata.category(c) != "Mn")
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
segs, _ = WhisperModel("tiny", device="cpu", compute_type="int8").transcribe(np.frombuffer(raw, np.float32), language="pt", word_timestamps=True)
W = [(w.start, n(w.word)) for s in segs for w in s.words]
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", sys.argv[1]], capture_output=True, text=True).stdout)
ini, i = [], 0
for k, (abre, _) in enumerate(CENAS):   # procura a palavra que abre a cena depois de uma pausa (>=0.35 s) ou no começo
    while i < len(W) and not (W[i][1].startswith(abre) and (k == 0 or W[i][0] - W[i - 1][0] > 0.35)):
        i += 1
    if i == len(W): sys.exit(f"não achei início da cena {k+1} ({abre})")
    ini.append(max(0, W[i][0] - 0.15)); i += 1
fim = ini[1:] + [dur]
cue = []
for k, (_, gat) in enumerate(CENAS):
    d = {}
    for g in gat:
        t = next((t for t, w in W if ini[k] <= t < fim[k] and w.startswith(g[:5])), None)
        d[g] = round((t - ini[k]) * 1000) if t is not None else None
    cue.append(d)
print("window.DUR=" + json.dumps([round(b - a, 3) for a, b in zip(ini, fim)]) + ";")
print("window.CUE=" + json.dumps(cue) + ";")
