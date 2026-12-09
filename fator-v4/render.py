#!/usr/bin/env python3
"""Renderiza uma cena HTML animada (com window.seek(t) e window.DURATION) para MP4.

Uso:
  python3 render.py cena.html saida.mp4 [--w 1080 --h 1920 --fps 30 --music trilha.mp3]

A pagina precisa expor:
  window.DURATION  -> duracao em segundos
  window.seek(t)   -> desenha o estado exato do tempo t (sem depender do relogio)
Render deterministico: cada quadro e capturado depois de seek(t), entao nao ha travadas.
"""
import argparse, subprocess, shutil, sys, pathlib
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("html"); ap.add_argument("out")
ap.add_argument("--w", type=int, default=1080); ap.add_argument("--h", type=int, default=1920)
ap.add_argument("--fps", type=int, default=30); ap.add_argument("--music")
ap.add_argument("--preview", action="store_true", help="renderiza a 1/2 resolucao e 15fps")
ap.add_argument("--alpha", action="store_true", help="fundo transparente: gera .mov (PNG com alfa) para sobrepor em video real")
ap.add_argument("--mb", type=int, default=1, help="motion blur: subquadros por quadro (ex. 4); shutter 180 graus")
a = ap.parse_args()
if a.preview:
    a.w, a.h, a.fps = a.w // 2, a.h // 2, 15

chrome = shutil.which("google-chrome") or shutil.which("chromium")
url = pathlib.Path(a.html).resolve().as_uri()
ff = ["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(a.fps), "-i", "-"]
if a.music:
    ff += ["-i", a.music, "-shortest", "-c:a", "aac", "-b:a", "192k"]
if a.alpha:
    ff = ["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(a.fps), "-c:v", "png", "-i", "-", "-c:v", "png", a.out]
else:
    ff += ["-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", a.out]

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=chrome, args=["--disable-gpu", "--force-color-profile=srgb"])
    pg = b.new_page(viewport={"width": a.w, "height": a.h}, device_scale_factor=1)
    pg.goto(url); pg.wait_for_load_state("networkidle")
    pg.evaluate("document.fonts.ready")
    dur = pg.evaluate("window.DURATION")
    n = int(round(dur * a.fps))
    proc = subprocess.Popen(ff, stdin=subprocess.PIPE)
    import io, numpy as np
    from PIL import Image
    for i in range(n):
        if a.mb <= 1:
            pg.evaluate(f"window.seek({i / a.fps})")
            proc.stdin.write(pg.screenshot(type="png", omit_background=True) if a.alpha else pg.screenshot(type="jpeg", quality=95))
        else:  # media de subquadros dentro de meio quadro (obturador 180)
            acc = None
            for k in range(a.mb):
                pg.evaluate(f"window.seek({(i + 0.5 * k / a.mb) / a.fps})")
                fr = np.asarray(Image.open(io.BytesIO(pg.screenshot(type="png"))).convert("RGB"), dtype=np.float32)
                acc = fr if acc is None else acc + fr
            buf = io.BytesIO(); Image.fromarray((acc / a.mb).astype(np.uint8)).save(buf, "JPEG", quality=95)
            proc.stdin.write(buf.getvalue())
        if i % (a.fps * 2) == 0:
            print(f"  {i}/{n} quadros", file=sys.stderr)
    proc.stdin.close(); proc.wait(); b.close()
print(f"ok: {a.out} ({dur}s, {n} quadros)")
