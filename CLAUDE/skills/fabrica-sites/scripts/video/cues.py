"""Narração -> cenas e marcas por palavra (Whisper tiny local).
Uso: python3 cues.py narra.mp3 cenas.json > cues.js
     python3 cues.py narra.mp3 --cenas 'olha:|repara:olho|agora:selo,prazo' > cues.js
     python3 cues.py narra.mp3 cenas.json --dump     (só lista as palavras e o tempo, para conferir)
cenas.json (por projeto, ao lado do roteiro) = lista na ordem da narração, 1 item por cena:
  [{"abre": "olha", "gatilhos": []}, {"abre": "repara", "gatilhos": ["olho"]}]   (ou ["olha", []])
  abre = palavra que abre a cena (depois de pausa de 0,35 s; sem acento, minúscula);
  gatilhos = palavras que disparam uma marca (círculo, selo): 1a ocorrência dentro da cena.
Saída: window.DUR (duração de cada cena, s) e window.CUE (ms de cada gatilho dentro da cena, null se não achou).
O Whisper tiny erra palavras ("selo" vira "cêma"): rode --dump e corrija o gatilho à mão.
Exemplo de formato: cenas-exemplo.json. Precisa de ffmpeg, numpy e faster-whisper."""
import argparse, json, subprocess, sys, unicodedata


def norm(s):
    return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if c.isalnum() and unicodedata.category(c) != "Mn")


def le_cenas(args):
    if args.cenas:
        itens = [p.split(":", 1) for p in args.cenas.split("|")]
        return [(norm(a), [norm(g) for g in gs.split(",") if g]) for a, gs in itens]
    if not args.json:
        sys.exit("faltou cenas.json ou --cenas")
    d = json.load(open(args.json, encoding="utf-8"))
    return [((norm(c[0]), [norm(g) for g in c[1]]) if isinstance(c, list) else (norm(c["abre"]), [norm(g) for g in c.get("gatilhos", [])])) for c in d]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("audio"); ap.add_argument("json", nargs="?")
    ap.add_argument("--cenas", help="cenas na linha: 'abre:gat1,gat2|abre2:'")
    ap.add_argument("--dump", action="store_true", help="só imprime palavra e tempo")
    ap.add_argument("--pausa", type=float, default=0.35, help="pausa mínima antes da palavra que abre a cena (s)")
    a = ap.parse_args()
    import numpy as np
    from faster_whisper import WhisperModel
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", a.audio, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
    segs, _ = WhisperModel("tiny", device="cpu", compute_type="int8").transcribe(np.frombuffer(raw, np.float32), language="pt", word_timestamps=True)
    W = [(w.start, norm(w.word)) for s in segs for w in s.words]
    if a.dump:
        print(" ".join(f"{t:.2f}:{w}" for t, w in W)); return
    cenas = le_cenas(a)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.audio], capture_output=True, text=True).stdout)
    ini, i = [], 0
    for k, (abre, _) in enumerate(cenas):  # palavra que abre a cena, depois de pausa (ou no começo)
        while i < len(W) and not (W[i][1].startswith(abre) and (k == 0 or W[i][0] - W[i - 1][0] > a.pausa)):
            i += 1
        if i == len(W):
            sys.exit(f"não achei início da cena {k + 1} ({abre}); rode com --dump")
        ini.append(max(0, W[i][0] - 0.15)); i += 1
    fim = ini[1:] + [dur]
    cue = []
    for k, (_, gat) in enumerate(cenas):
        d = {}
        for g in gat:
            t = next((t for t, w in W if ini[k] <= t < fim[k] and w.startswith(g[:5])), None)
            d[g] = round((t - ini[k]) * 1000) if t is not None else None
        cue.append(d)
    print("window.DUR=" + json.dumps([round(b - x, 3) for x, b in zip(ini, fim)]) + ";")
    print("window.CUE=" + json.dumps(cue) + ";")


if __name__ == "__main__":
    main()
