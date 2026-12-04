"""Vídeo de objeto sobre fundo liso -> WebM VP9 com transparência (para scrub sobre a página).
Uso: python3 quadros_alfa.py entrada.mp4 saida.webm [--lado 640] [--crf 30] [--gop 4] [--segmentar]
Recorta cada quadro com recorta_fundo.recorta (alfa suave, cor des-misturada).
Chrome, Edge e Firefox mostram o alfa; Safari não: lá o site usa a foto PNG.
"""
import argparse
import glob
import os
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from recorta_fundo import recorta, recorta_seg  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("entrada"); ap.add_argument("saida")
ap.add_argument("--lado", type=int, default=640)
ap.add_argument("--crf", type=int, default=30)
ap.add_argument("--gop", type=int, default=4)
ap.add_argument("--segmentar", action="store_true", help="rembg por quadro (recomendado quando objeto e fundo têm cor parecida)")
x = ap.parse_args()

tmp = tempfile.mkdtemp()
fps = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate",
                      "-of", "csv=p=0", x.entrada], capture_output=True, text=True).stdout.strip() or "24"
subprocess.run(["ffmpeg", "-loglevel", "error", "-i", x.entrada, "-vf", f"scale={x.lado}:{x.lado}", f"{tmp}/q%04d.png"], check=True)
sess, ant = None, None
if x.segmentar:
    from rembg import new_session, remove
    sess = new_session("isnet-general-use")
for f in sorted(glob.glob(f"{tmp}/q*.png")):
    rgb = np.asarray(Image.open(f).convert("RGB"))
    if sess:
        m = np.asarray(remove(Image.fromarray(rgb), session=sess, only_mask=True)).astype(np.float32)
        m = m if ant is None else 0.6 * m + 0.4 * ant  # suaviza tremida da máscara entre quadros
        ant = m
        out = recorta_seg(rgb, m.astype(np.uint8))
    else:
        out = recorta(rgb)
    Image.fromarray(out, "RGBA").save(f.replace("/q", "/a"))
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", fps, "-i", f"{tmp}/a%04d.png",
                "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", str(x.crf),
                "-g", str(x.gop), "-auto-alt-ref", "0", "-an", x.saida], check=True)
print(x.saida, os.path.getsize(x.saida) // 1024, "KB")
