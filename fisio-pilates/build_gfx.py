"""Gera PNGs (texto por plano, cartela final, capa) para o comercial Pilates."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H = 1080, 1920
F = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
FS = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'
AZUL, NAVY = (0, 132, 240), (4, 24, 100)

def headline(txt, out, y=1430, size=92):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    f = ImageFont.truetype(F, size)
    lines = txt.split('\n')
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ds = ImageDraw.Draw(sh)
    d = ImageDraw.Draw(im)
    yy = y
    for ln in lines:
        w = d.textlength(ln, font=f); x = (W - w) / 2
        ds.text((x, yy + 4), ln, font=f, fill=(0, 0, 0, 150))
        d.text((x, yy), ln, font=f, fill=(255, 255, 255, 255))
        yy += int(size * 1.12)
    sh = sh.filter(ImageFilter.GaussianBlur(10))
    Image.alpha_composite(sh, im).save(out)

T = [('c1', 'Sua lombar trava?'), ('c2', 'Pilates na\nFisio Aquática'),
     ('c3', 'Aula acompanhada\nde perto'), ('c4', 'Alongar sem embalo'),
     ('c5', 'Core firme pode\najudar a lombar'), ('c6', 'Pra qualquer idade')]
for k, t in T:
    headline(t, f'gfx/{k}.png', y=1500 if k=='c2' else 1430)

logo = Image.open('src/logo.png').convert('RGBA')
def endcard(out_logo, out_txt):
    lw = 640; lg = logo.resize((lw, int(logo.height * lw / logo.width)), Image.LANCZOS)
    a = Image.new('RGBA', (W, H), (0, 0, 0, 0)); a.alpha_composite(lg, ((W - lw) // 2, 560)); a.save(out_logo)
    b = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(b)
    f1 = ImageFont.truetype(F, 96); f2 = ImageFont.truetype(FS, 44)
    for txt, f, c, y in [('Comenta PILATES', f1, AZUL, 1120), ('agende sua avaliação', f2, NAVY, 1262),
                         ('Setor Marista, Goiânia', f2, NAVY, 1322)]:
        w = d.textlength(txt, font=f); d.text(((W - w) / 2, y), txt, font=f, fill=c)
    b.save(out_txt)
endcard('gfx/end_logo.png', 'gfx/end_txt.png')

# capa: fachada real clara + gancho + logo + CTA
fa = Image.open('src/fachada-dia.jpg').convert('RGB')
s = H / fa.height; fa = fa.resize((int(fa.width * s), H), Image.LANCZOS)
x0 = int(fa.width * 0.2); cap = fa.crop((x0, 0, x0 + W, H)).convert('RGBA')
grad = Image.new('RGBA', (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(grad)
for y in range(H):
    a = int(max(0, (y - 900) / 1020) * 235); gd.line([(0, y), (W, y)], fill=(255, 255, 255, a))
cap = Image.alpha_composite(cap, grad); d = ImageDraw.Draw(cap)
lw = 460; lg = logo.resize((lw, int(logo.height * lw / logo.width)), Image.LANCZOS)
# logo ja na fachada
for txt, f, c, y in [('Sua lombar trava?', ImageFont.truetype(F, 104), NAVY, 1300),
                     ('Comenta PILATES', ImageFont.truetype(F, 80), AZUL, 1440)]:
    w = d.textlength(txt, font=f); d.text(((W - w) / 2, y), txt, font=f, fill=c)
cap.convert('RGB').save('capa_pilates.png')
print('ok')
