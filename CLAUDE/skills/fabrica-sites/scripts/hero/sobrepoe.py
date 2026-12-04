"""Confere o site contra o board: sobreposição a 50% e mapa de diferença (método que fechou a fidelidade).
Uso: python3 sobrepoe.py board.png captura.png saida-prefixo [--sem-alinhar] [--roi x0,y0,x1,y1]
Gera <prefixo>-50.png (mistura 50%) e <prefixo>-diff.png (diferença amplificada, claro = diferente)
e imprime 1 linha JSON: deslocamento medido e % de pixels com diferença acima de 24/255.
Meta: sobrar só borda de 1 a 3 px. Mancha larga no mapa = peça no lugar errado ou tom diferente.
A captura é redimensionada para o tamanho do board (tire a captura na mesma proporção, ex. 1440x804).
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from alinha import desloca, fase  # noqa: E402


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("board"); ap.add_argument("captura"); ap.add_argument("prefixo")
    ap.add_argument("--sem-alinhar", action="store_true", help="não compensa deslocamento")
    ap.add_argument("--roi", help="x0,y0,x1,y1 para medir o deslocamento")
    a = ap.parse_args()
    ref = Image.open(a.board).convert("RGB")
    cap = Image.open(a.captura).convert("RGB").resize(ref.size, Image.LANCZOS)
    dx = dy = 0.0
    if not a.sem_alinhar:
        roi = tuple(int(v) for v in a.roi.split(",")) if a.roi else None
        dx, dy, _ = fase(ref, cap, roi)
        cap = desloca(cap, dx, dy)
    r, c = np.asarray(ref, np.float32), np.asarray(cap, np.float32)
    Image.fromarray(((r + c) / 2).astype(np.uint8)).save(a.prefixo + "-50.png")
    d = np.abs(r - c).max(2)
    Image.fromarray(np.clip(d * 4, 0, 255).astype(np.uint8)).save(a.prefixo + "-diff.png")
    print(json.dumps({"dx": round(dx, 2), "dy": round(dy, 2), "pct_diferente": round(float((d > 24).mean() * 100), 2)}))


if __name__ == "__main__":
    main()
