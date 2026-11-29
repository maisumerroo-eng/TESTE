"""Recorta uma peça do próprio board (fita, selo, logo) em PNG com alfa, com borda acolchoada.
Uso:
  fita (amarelo + texto escuro cercado):
    python3 recorta_pecas.py board.png fita.png --caixa x0,y0,x1,y1 --cor "#F5B800" --tol 70 --fecha 25
  logo ou objeto sobre fundo liso (chave de cor do fundo):
    python3 recorta_pecas.py board.png logo.png --caixa x0,y0,x1,y1 --fundo "#E8E2DA" --tol 28
  retângulo simples: só --caixa.
Opções: --acolchoar N (px de margem em volta da peça, padrão 12), --suave N (desfoque da borda do
alfa em px, padrão 1.5), --largura N (redimensiona a saída), --max-fundo (ver abaixo).
--cor: o alfa fica onde a cor está perto da chave; --fecha N preenche o que está dentro da peça
(letras escuras da fita) por fechamento morfológico de N px. --fundo: alfa 0 onde a cor é do fundo,
rampa até 2x a tolerância, e a cor é "des-misturada" do fundo para não sobrar halo.
Sempre confira o PNG sobre fundo escuro e sobre fundo claro. Só precisa de numpy e Pillow.
"""
import argparse

import numpy as np
from PIL import Image, ImageFilter


def hexrgb(s):
    s = s.lstrip("#")
    return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], np.float32)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("board"); ap.add_argument("saida")
    ap.add_argument("--caixa", required=True, help="x0,y0,x1,y1 em px do board")
    g = ap.add_mutually_exclusive_group()
    g.add_argument("--cor", help="chave: manter pixels desta cor (#hex)")
    g.add_argument("--fundo", help="chave: remover pixels desta cor de fundo (#hex)")
    ap.add_argument("--tol", type=float, default=60, help="distância de cor (0-441) da chave")
    ap.add_argument("--fecha", type=int, default=0, help="px de fechamento morfológico (preenche texto dentro da peça)")
    ap.add_argument("--acolchoar", type=int, default=12)
    ap.add_argument("--suave", type=float, default=1.5)
    ap.add_argument("--largura", type=int, default=0)
    a = ap.parse_args()
    x0, y0, x1, y1 = (int(v) for v in a.caixa.split(","))
    im = Image.open(a.board).convert("RGB")
    p = a.acolchoar
    x0, y0, x1, y1 = max(0, x0 - p), max(0, y0 - p), min(im.width, x1 + p), min(im.height, y1 + p)
    rgb = np.asarray(im.crop((x0, y0, x1, y1)), np.float32)
    if a.cor:
        d = np.linalg.norm(rgb - hexrgb(a.cor), axis=2)
        m = Image.fromarray(((d < a.tol) * 255).astype(np.uint8))
        if a.fecha:
            k = a.fecha * 2 + 1
            m = m.filter(ImageFilter.MaxFilter(k)).filter(ImageFilter.MinFilter(k))
        alfa = np.asarray(m, np.float32) / 255
    elif a.fundo:
        fu = hexrgb(a.fundo)
        d = np.linalg.norm(rgb - fu, axis=2)
        alfa = np.clip((d - a.tol) / max(a.tol, 1), 0, 1)
        al = np.maximum(alfa[..., None], 1e-3)
        rgb = np.clip((rgb - (1 - alfa[..., None]) * fu) / al, 0, 255)  # tira o halo do fundo
    else:
        alfa = np.ones(rgb.shape[:2], np.float32)
    if a.suave > 0:
        alfa = np.asarray(Image.fromarray((alfa * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(a.suave)), np.float32) / 255
    ys, xs = np.where(alfa > 0.02)
    if not len(xs):
        raise SystemExit("nada sobrou: aumente --tol ou confira --caixa e a cor")
    b = (max(0, xs.min() - p), max(0, ys.min() - p), min(rgb.shape[1], xs.max() + 1 + p), min(rgb.shape[0], ys.max() + 1 + p))
    out = np.dstack([rgb, alfa * 255]).astype(np.uint8)
    res = Image.fromarray(out, "RGBA").crop(b)
    if a.largura:
        res = res.resize((a.largura, round(res.height * a.largura / res.width)), Image.LANCZOS)
    res.save(a.saida)
    print(f"{a.saida} {res.width}x{res.height} origem x={x0 + b[0]} y={y0 + b[1]} (posição no board, para o CSS)")


if __name__ == "__main__":
    main()
