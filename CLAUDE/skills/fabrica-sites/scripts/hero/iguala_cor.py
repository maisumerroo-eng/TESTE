"""Iguala a cor de uma edição do board à base (ou ao board).
Uso: python3 iguala_cor.py base.png edicao.png saida.png [--roi x0,y0,x1,y1] [--reg b] [--tol 18]
A edição de IA muda o tom (visto: azul do painel mais claro). Passo a passo:
  1. Só entram na conta os pixels ESTÁVEIS: iguais nas duas imagens (diferença < --tol),
     dentro de --roi se dado. Assim texto removido e peças novas não contaminam.
  2. Por canal: média e desvio da edição passam a ser os da base (ajuste "ms").
  3. --reg b (ou r, g, rg, rgb): nesses canais troca o ajuste por regressão linear
     base = a*edicao + b nos pixels estáveis. Use no canal do painel que ainda destoa (azul).
As duas imagens devem estar alinhadas (rode alinha.py antes) e ter o mesmo tamanho.
Imprime 1 linha JSON: pixels estáveis usados e o erro médio por canal antes e depois.
"""
import argparse
import json

import numpy as np
from PIL import Image


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("base"); ap.add_argument("edicao"); ap.add_argument("saida")
    ap.add_argument("--roi", help="x0,y0,x1,y1: região estável (fundo que não muda)")
    ap.add_argument("--reg", default="", help="canais com regressão linear em vez de média/desvio (ex.: b)")
    ap.add_argument("--tol", type=float, default=18, help="diferença máxima (0-255) para o pixel contar como estável")
    a = ap.parse_args()
    base = np.asarray(Image.open(a.base).convert("RGB"), np.float32)
    ed = np.asarray(Image.open(a.edicao).convert("RGB"), np.float32)
    if ed.shape != base.shape:
        raise SystemExit("tamanhos diferentes: alinhe/redimensione antes (alinha.py)")
    est = np.abs(base - ed).max(2) < a.tol
    if a.roi:
        x0, y0, x1, y1 = (int(v) for v in a.roi.split(","))
        m = np.zeros_like(est); m[y0:y1, x0:x1] = True; est &= m
    if est.sum() < 500:
        raise SystemExit("poucos pixels estáveis: aumente --tol ou ajuste --roi")
    out = ed.copy(); antes, depois = [], []
    for i, nome in enumerate("rgb"):
        b, e = base[..., i][est].astype(np.float64), ed[..., i][est].astype(np.float64)
        if nome in a.reg.lower():
            ca, cb = np.polyfit(e, b, 1)
            out[..., i] = ed[..., i] * ca + cb
        else:
            out[..., i] = (ed[..., i] - e.mean()) * (b.std() / (e.std() + 1e-6)) + b.mean()
        antes.append(round(float(np.abs(b - e).mean()), 2))
        depois.append(round(float(np.abs(b - np.clip(out[..., i], 0, 255)[est]).mean()), 2))
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(a.saida)
    print(json.dumps({"pixels_estaveis": int(est.sum()), "erro_antes_rgb": antes, "erro_depois_rgb": depois}))


if __name__ == "__main__":
    main()
