# Gera as camadas do post aquático (1080x1350) para o Adobe Express.
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import os, math, random

D = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(D, '..')
OUT = os.path.join(D, 'layers')
os.makedirs(OUT, exist_ok=True)
W, H = 1080, 1350
WATER = 1060  # linha da água
rng = random.Random(7)


def caustics(w, h, t=1.7, scale=3.2):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    TAU = 2 * math.pi
    px = (x / w * scale * TAU) % TAU - 250
    py = (y / w * scale * TAU) % TAU - 250
    ix, iy = px.copy(), py.copy()
    c = np.ones_like(px)
    inten = 0.005
    for n in range(5):
        tt = t * (1 - 3.5 / (n + 1))
        ix, iy = px + np.cos(tt - ix) + np.sin(tt + iy), py + np.sin(tt - iy) + np.cos(tt + ix)
        c += 1.0 / np.sqrt((px / (np.sin(ix + tt) / inten)) ** 2 + (py / (np.cos(iy + tt) / inten)) ** 2)
    c /= 5
    c = 1.17 - np.power(c, 1.4)
    return np.clip(np.power(np.abs(c), 8), 0, 1)


def lerp(a, b, t):
    return a + (b - a) * t


# ---------- fundo ----------
yy = np.linspace(0, 1, H)[:, None, None]
top = np.array([3, 18, 58], np.float32)
mid = np.array([8, 72, 160], np.float32)
low = np.array([22, 170, 222], np.float32)
g = np.where(yy < 0.55, lerp(top, mid, yy / 0.55), lerp(mid, low, (yy - 0.55) / 0.45))
bg = np.repeat(g, W, axis=1)

# brilho central atrás dos donos
y, x = np.mgrid[0:H, 0:W].astype(np.float32)
glow = np.exp(-(((x - 540) / 420) ** 2 + ((y - 760) / 520) ** 2))
bg += glow[..., None] * np.array([30, 120, 170], np.float32) * 0.55

# raios de luz vindos de cima
rays = np.zeros((H, W), np.float32)
for k in range(9):
    cx = rng.uniform(-100, 1180)
    ang = rng.uniform(-0.22, 0.22)
    wd = rng.uniform(40, 120)
    d = np.abs((x - cx) - (y * math.tan(ang)))
    rays += np.exp(-(d / wd) ** 2) * rng.uniform(0.25, 0.6)
rays *= np.clip(1 - y / 1100, 0, 1) ** 1.3
bg += rays[..., None] * np.array([120, 200, 255], np.float32) * 0.35

# cáusticas suaves no fundo
ca = np.array(Image.fromarray((caustics(540, 675) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(np.float32) / 255
bg += (ca * (0.04 + 0.34 * np.clip((y - 300) / (H - 300), 0, 1)))[..., None] * np.array([150, 235, 255], np.float32)

img = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)).convert('RGBA')

# bolhas subindo nas laterais
bub = Image.new('RGBA', (W, H), (0, 0, 0, 0))
bd = ImageDraw.Draw(bub)
for _ in range(70):
    side = rng.random() < 0.5
    bx = rng.uniform(20, 300) if side else rng.uniform(780, 1060)
    by = rng.uniform(380, 1040)
    r = rng.choice([3, 4, 5, 6, 8, 10, 14, 18, 24]) * rng.uniform(0.8, 1.2)
    a = int(rng.uniform(90, 190))
    bd.ellipse((bx - r, by - r, bx + r, by + r), outline=(200, 240, 255, a), width=max(2, int(r / 6)))
    bd.ellipse((bx - r * 0.45, by - r * 0.6, bx - r * 0.05, by - r * 0.2), fill=(255, 255, 255, min(255, a + 40)))
img = Image.alpha_composite(img, bub.filter(ImageFilter.GaussianBlur(0.6)))
img.convert('RGB').save(os.path.join(OUT, 'bg_aquatico.jpg'), quality=92)

# ---------- donos recortados (defringe + escala) ----------
cut = Image.open(os.path.join(SRC, 'gerado', 'donos_recorte_hq.png')).convert('RGBA')
cut = cut.crop(cut.getbbox())
a = cut.getchannel('A').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
cut.putalpha(a)
s = 1760 / cut.width  # camada em 2x (exibida a 880px) para nitidez
cut = cut.resize((int(cut.width * s), int(cut.height * s)), Image.LANCZOS)
DUO_X, DUO_Y = (W - 880) // 2, 450
cut = cut.crop((0, 0, cut.width, min(cut.height, 2 * (H + 40 - DUO_Y))))
cut.save(os.path.join(OUT, 'donos.png'))
print('donos', cut.size, DUO_X, DUO_Y)

# ---------- lâmina d'água na frente ----------
wl = np.zeros((H, W, 4), np.float32)
surf = WATER + 10 * np.sin(x[0] / 70) + 6 * np.sin(x[0] / 23 + 1.3)  # contorno da superfície
depth = (y - surf[None, :])
inside = depth > 0
wc_top = np.array([60, 205, 240], np.float32)
wc_bot = np.array([6, 70, 150], np.float32)
t = np.clip(depth / (H - WATER), 0, 1)[..., None]
wl[..., :3] = lerp(wc_top, wc_bot, t)
alpha = np.clip(0.62 + 0.33 * t[..., 0], 0, 0.95) * inside
ca2 = caustics(1080, 300, t=4.2, scale=4.5)
cav = np.zeros((H, W), np.float32)
cav[WATER - 20:WATER + 280] = ca2[:300][:H - (WATER - 20)][:, :W][:300]
wl[..., :3] += (cav * 0.55 * inside)[..., None] * 255
# linha de brilho na superfície
hl = np.exp(-((depth - 2) / 3.0) ** 2)
wl[..., :3] = wl[..., :3] * (1 - hl[..., None]) + 255 * hl[..., None]
alpha = np.maximum(alpha, hl * 0.95)
# espuma/ondinhas logo abaixo
foam = np.exp(-((depth - 14) / 7) ** 2) * (0.5 + 0.5 * np.sin(x / 9 + y / 5))
wl[..., :3] = wl[..., :3] * (1 - 0.35 * foam[..., None]) + 255 * 0.35 * foam[..., None]
wl[..., 3] = alpha * 255
water = Image.fromarray(np.clip(wl, 0, 255).astype(np.uint8), 'RGBA')
# respingos em volta dos donos
sp = Image.new('RGBA', (W, H), (0, 0, 0, 0))
sd = ImageDraw.Draw(sp)
for _ in range(26):
    sx = rng.choice([rng.uniform(80, 300), rng.uniform(780, 1000), rng.gauss(540, 300)])
    sy = WATER - abs(rng.gauss(0, 14)) - 4
    r = rng.uniform(2, 5.5)
    sd.ellipse((sx - r, sy - r * 1.25, sx + r, sy + r * 1.25), fill=(220, 248, 255, int(rng.uniform(150, 235))))
    sd.ellipse((sx - r * 0.5, sy - r * 0.9, sx - r * 0.05, sy - r * 0.35), fill=(255, 255, 255, 255))
water = Image.alpha_composite(water, sp.filter(ImageFilter.GaussianBlur(0.7)))
water = water.crop((0, WATER - 160, W, H))
water.save(os.path.join(OUT, 'agua_frente.png'))
print('agua top', WATER - 160)

# ---------- selo bolha "Desde 2008" ----------
S = 190
yy2, xx2 = np.mgrid[0:S, 0:S].astype(np.float32)
r = np.sqrt((xx2 - S / 2) ** 2 + (yy2 - S / 2) ** 2) / (S / 2)
sel = np.zeros((S, S, 4), np.float32)
sel[..., :3] = lerp(np.array([110, 235, 255], np.float32), np.array([20, 140, 230], np.float32), np.clip(r, 0, 1)[..., None])
spec = np.exp(-(((xx2 - S * 0.33) / (S * 0.16)) ** 2 + ((yy2 - S * 0.27) / (S * 0.10)) ** 2))
sel[..., :3] += spec[..., None] * 200
rim = np.exp(-((r - 0.96) / 0.035) ** 2)
sel[..., :3] += rim[..., None] * 120
sel[..., 3] = np.clip((1 - r) * 60, 0, 1) * 255
Image.fromarray(np.clip(sel, 0, 255).astype(np.uint8), 'RGBA').save(os.path.join(OUT, 'selo_bolha.png'))

# ---------- logo branco (sem fundo) ----------
lg = np.array(Image.open(os.path.join(SRC, 'logo-original.png')).convert('RGBA')).astype(np.float32)
R, G, B = lg[..., 0], lg[..., 1], lg[..., 2]
lum = 0.3 * R + 0.59 * G + 0.11 * B
dark = lum < 90  # azul-marinho e cinza escuro viram branco
lg[dark, :3] = 255
rows = np.where(lg[..., 3].max(1) > 10)[0]
txt0 = rows[0] + int((rows[-1] - rows[0]) * 0.66)
lg[txt0:, :, :3] = 255  # nome todo em branco
lgi = Image.fromarray(lg.astype(np.uint8), 'RGBA')
lgi = lgi.crop(lgi.getbbox())
lgi.save(os.path.join(OUT, 'logo_branco.png'))
print('logo', lgi.size)
