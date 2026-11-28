"""Recorta objeto sobre fundo liso em PNG com alfa suave (vapor e sombra viram semitransparentes).
Uso: python3 recorta_fundo.py entrada.png saida.png [--lado 1024] [--min 10] [--faixa 45]
O fundo é estimado pelos 4 cantos. Alfa = distância de cor ao fundo; a cor é "des-misturada"
(fg = (pixel - (1-a)*fundo)/a) para não sobrar halo da cor do fundo.
Também é importado por quadros_alfa.py para vídeo.
"""
import argparse

import numpy as np
from PIL import Image


def recorta(rgb, d_min=14.0, faixa=40.0):
    """Fundo estimado como campo suave (pega vinheta e gradiente), não uma cor só."""
    from PIL import ImageFilter
    im = rgb.astype(np.float32)
    h, w = im.shape[:2]
    k = max(8, min(h, w) // 30)
    cantos = np.concatenate([im[:k, :k].reshape(-1, 3), im[:k, -k:].reshape(-1, 3),
                             im[-k:, :k].reshape(-1, 3), im[-k:, -k:].reshape(-1, 3)])
    base = np.median(cantos, 0)
    # 1a passada: o que é claramente objeto vira a cor base; blur grande = campo de fundo
    obj = np.abs(im - base).sum(2) > 30
    tmp = im.copy(); tmp[obj] = base
    raio = max(8, min(h, w) // 12)
    campo = np.asarray(Image.fromarray(tmp.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(raio))).astype(np.float32)
    d = np.abs(im - campo).sum(2)
    a = np.clip((d - d_min) / faixa, 0, 1)
    # borda do quadro sempre transparente (o objeto fica centralizado)
    yy, xx = np.mgrid[0:h, 0:w]
    borda = np.minimum.reduce([xx, w - 1 - xx, yy, h - 1 - yy]) / (min(h, w) * 0.06)
    a = a * np.clip(borda, 0, 1)
    a = a[..., None]
    fg = np.where(a > 0.02, (im - (1 - a) * campo) / np.maximum(a, 0.02), im)
    return np.dstack([fg.clip(0, 255), a[..., 0] * 255]).astype(np.uint8)

def recorta_seg(rgb, mascara, vapor=True):
    """Recorte com máscara de segmentação (rembg) + vapor/fumaça claros recuperados à parte.
    mascara: uint8 0..255 do objeto. O vapor é o que fica MAIS CLARO que o fundo fora do objeto."""
    from PIL import ImageFilter
    im = rgb.astype(np.float32)
    h, w = im.shape[:2]
    seg = mascara.astype(np.float32) / 255.0
    obj = seg > 0.1
    base = np.median(im[~obj], 0) if (~obj).any() else im.reshape(-1, 3).mean(0)
    tmp = im.copy(); tmp[obj] = base
    raio = max(8, min(h, w) // 12)
    campo = np.asarray(Image.fromarray(tmp.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(raio))).astype(np.float32)
    a = seg
    if vapor:
        lum = im.mean(2); lbg = campo.mean(2)
        a_vap = np.clip((lum - lbg - 4) / 22, 0, 1) * (1 - seg)
        yy, xx = np.mgrid[0:h, 0:w]
        borda = np.minimum.reduce([xx, w - 1 - xx, yy, h - 1 - yy]) / (min(h, w) * 0.06)
        a = np.maximum(seg, a_vap * np.clip(borda, 0, 1) * 0.9)
    a3 = a[..., None]
    fg = np.where(a3 > 0.02, (im - (1 - a3) * campo) / np.maximum(a3, 0.02), im)
    fg = np.where(seg[..., None] > 0.5, im, fg)  # dentro do objeto, cor original
    return np.dstack([fg.clip(0, 255), a * 255]).astype(np.uint8)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("entrada"); ap.add_argument("saida")
    ap.add_argument("--lado", type=int, default=1024)
    ap.add_argument("--segmentar", action="store_true", help="usa rembg (isnet-general-use) para o objeto")
    ap.add_argument("--min", type=float, default=14); ap.add_argument("--faixa", type=float, default=40)
    x = ap.parse_args()
    rgb = np.asarray(Image.open(x.entrada).convert("RGB"))
    if x.segmentar:
        from rembg import new_session, remove
        m = np.asarray(remove(Image.fromarray(rgb), session=new_session("isnet-general-use"), only_mask=True))
        out = Image.fromarray(recorta_seg(rgb, m), "RGBA")
    else:
        out = Image.fromarray(recorta(rgb, x.min, x.faixa), "RGBA")
    out.resize((x.lado, x.lado), Image.LANCZOS).save(x.saida, optimize=True)
    print(x.saida, out.getbbox())
