"""Alinha uma edição do board ao board original por correlação de fase.
Uso: python3 alinha.py board.png edicao.png saida.png [--roi x0,y0,x1,y1] [--so-medir]
Imprime 1 linha JSON: {"dx":..,"dy":..,"confianca":..}. dx/dy = quanto a edição foi movida para casar.
A edição de IA costuma sair deslocada alguns px (visto: 8 a 18 px). A medição usa só os gradientes
(bordas), então muda pouco com cor e tom. Use --roi numa região que a edição NÃO mexeu
(ex.: lado do objeto, fora de texto e botão removidos). Sem --roi usa a imagem inteira.
Só precisa de numpy e Pillow. Também é importado por sobrepoe.py.
"""
import argparse
import json

import numpy as np
from PIL import Image


def _borda(im, roi=None):
    g = np.asarray(im.convert("L"), np.float32)
    if roi:
        x0, y0, x1, y1 = roi
        g = g[y0:y1, x0:x1]
    gy, gx = np.gradient(g)
    m = np.hypot(gx, gy)
    h, w = m.shape
    return m * np.outer(np.hanning(h), np.hanning(w))  # janela evita pico falso das bordas da imagem


def fase(ref, img, roi=None):
    """(dx, dy, confianca): desloque `img` por (dx, dy) para casar com `ref`. Subpixel por parábola."""
    a, b = _borda(ref, roi), _borda(img.resize(ref.size) if img.size != ref.size else img, roi)
    r = np.fft.fft2(a) * np.conj(np.fft.fft2(b))
    r /= np.abs(r) + 1e-9
    c = np.real(np.fft.ifft2(r))
    py, px = np.unravel_index(np.argmax(c), c.shape)
    h, w = c.shape

    def sub(v, n, lo, mid, hi):
        d = lo - 2 * mid + hi
        s = 0.0 if abs(d) < 1e-9 else 0.5 * (lo - hi) / d
        return (v + s) - (n if v + s > n / 2 else 0)

    dx = sub(px, w, c[py, (px - 1) % w], c[py, px], c[py, (px + 1) % w])
    dy = sub(py, h, c[(py - 1) % h, px], c[py, px], c[(py + 1) % h, px])
    conf = float(c[py, px] / (np.abs(c).mean() * 10 + 1e-9))
    return dx, dy, min(conf, 1.0) if conf < 1 else 1.0


def desloca(im, dx, dy):
    """Move a imagem em (dx, dy) px com borda replicada (sem faixa preta)."""
    p = int(max(abs(dx), abs(dy))) + 3
    a = np.pad(np.asarray(im.convert("RGB")), ((p, p), (p, p), (0, 0)), mode="edge")
    t = Image.fromarray(a).transform(a.shape[1::-1], Image.AFFINE, (1, 0, -dx, 0, 1, -dy), Image.BICUBIC)
    return t.crop((p, p, p + im.width, p + im.height))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("board"); ap.add_argument("edicao"); ap.add_argument("saida")
    ap.add_argument("--roi", help="x0,y0,x1,y1 em px do board: região que a edição não mexeu")
    ap.add_argument("--so-medir", action="store_true", help="só imprime dx,dy; não grava a saída")
    a = ap.parse_args()
    roi = tuple(int(v) for v in a.roi.split(",")) if a.roi else None
    ref, ed = Image.open(a.board).convert("RGB"), Image.open(a.edicao).convert("RGB")
    if ed.size != ref.size:
        ed = ed.resize(ref.size, Image.LANCZOS)
    dx, dy, conf = fase(ref, ed, roi)
    print(json.dumps({"dx": round(dx, 2), "dy": round(dy, 2), "confianca": round(conf, 3)}))
    if not a.so_medir:
        desloca(ed, dx, dy).save(a.saida)


if __name__ == "__main__":
    main()
