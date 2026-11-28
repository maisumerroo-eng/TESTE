"""Compara a imagem de referência com o HTML renderizado (modo Image to HTML).
Uso: python3 compara.py <referencia.png> <url-ou-arquivo.html> [--largura 1440] [--saida docs/compara]
Gera <saida>-lado-a-lado.png (referência | render | diferença) e imprime 1 linha:
  similaridade 0-100 e as 3 faixas horizontais mais diferentes (onde mexer primeiro).
Precisa: Pillow e Playwright (Node, pré-instalado) ou chromium.
"""
import argparse
import os
import subprocess
import sys
import tempfile

from PIL import Image, ImageChops, ImageOps

ap = argparse.ArgumentParser()
ap.add_argument("ref")
ap.add_argument("alvo")
ap.add_argument("--largura", type=int, default=None, help="padrão: largura da referência, no máximo 1440")
ap.add_argument("--saida", default="docs/compara")
a = ap.parse_args()

ref = Image.open(a.ref).convert("RGB")
largura = a.largura or min(ref.width, 1440)
if ref.width != largura:
    ref = ref.resize((largura, round(ref.height * largura / ref.width)), Image.LANCZOS)

alvo = a.alvo if a.alvo.startswith("http") else "file://" + os.path.abspath(a.alvo)
tmp = tempfile.NamedTemporaryFile(suffix=".png", delete=False).name
js = f"""
const {{ chromium }} = require('playwright');
(async () => {{
  const b = await chromium.launch();
  const p = await b.newPage({{ viewport: {{ width: {largura}, height: {ref.height} }}, deviceScaleFactor: 1 }});
  await p.goto({alvo!r}, {{ waitUntil: 'networkidle' }});
  await p.waitForTimeout(500);
  await p.screenshot({{ path: {tmp!r}, fullPage: true }});
  await b.close();
}})();
"""
r = subprocess.run(["node", "-e", js], capture_output=True, text=True)
if r.returncode:
    sys.exit("falha ao renderizar: " + r.stderr.strip().splitlines()[-1])

render = Image.open(tmp).convert("RGB")
altura = min(ref.height, render.height)
ref_c, ren_c = ref.crop((0, 0, largura, altura)), render.crop((0, 0, largura, altura))

diff = ImageChops.difference(ImageOps.grayscale(ref_c), ImageOps.grayscale(ren_c))
hist = diff.histogram()
media = sum(i * n for i, n in enumerate(hist)) / max(1, sum(hist))
similaridade = round(100 - media / 255 * 100, 1)

faixas = []
passo = max(1, altura // 12)
for y in range(0, altura, passo):
    f = diff.crop((0, y, largura, min(altura, y + passo)))
    h = f.histogram()
    faixas.append((sum(i * n for i, n in enumerate(h)) / max(1, sum(h)), y))
piores = sorted(faixas, reverse=True)[:3]

os.makedirs(os.path.dirname(a.saida) or ".", exist_ok=True)
lado = Image.new("RGB", (largura * 3, altura), "white")
lado.paste(ref_c, (0, 0))
lado.paste(ren_c, (largura, 0))
lado.paste(ImageOps.autocontrast(diff).convert("RGB"), (largura * 2, 0))
escala = min(1, 2400 / lado.width)
lado = lado.resize((round(lado.width * escala), round(lado.height * escala)))
lado.save(a.saida + "-lado-a-lado.png")

extra = "" if render.height == ref.height else f"; altura render {render.height}px vs ref {ref.height}px"
onde = "" if similaridade >= 99 else "; mexer primeiro nas faixas y=" + ", ".join(f"{y}-{y+passo}px" for _, y in piores)
print(f"similaridade {similaridade}/100{onde}{extra}")
