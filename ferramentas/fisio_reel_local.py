"""Reel cinematográfico Fisio Aquática (30s, 9:16, 24fps).
Clipes da Cloudinary + fotos animadas + transição de ondulação d'água,
bolhas, textos animados, fecho com logo. Saída sem áudio (mix separado).
uso: python3 fisio_reel_local.py <pasta_reel> <saida.mp4>
"""
import sys, os, math, subprocess, random
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

R = sys.argv[1]; OUT = sys.argv[2]
W, H, FPS = 1080, 1920, 24
FONT = '/home/user/TESTE/ferramentas/fontes/'
LOGO = os.path.join(R, '..', 'post_adobe', 'layers', 'logo_branco.png')
rng = random.Random(3)


def ease(t):
    t = min(max(t, 0.0), 1.0); return t * t * (3 - 2 * t)


def eo(t):
    t = min(max(t, 0.0), 1.0); return 1 - (1 - t) ** 3


def load_clip(path):
    cap = cv2.VideoCapture(path); fr = []
    while True:
        ok, f = cap.read()
        if not ok: break
        f = cv2.resize(f, (W, H), interpolation=cv2.INTER_LANCZOS4)
        bl = cv2.GaussianBlur(f, (0, 0), 1.2)
        f = cv2.addWeighted(f, 1.35, bl, -0.35, 0)  # unsharp leve
        fr.append(f)
    return fr


class Clip:
    def __init__(self, frames, start):
        self.f = frames; self.s = start
    def get(self, t):  # t = tempo local em segundos
        i = int(round((self.s + t) * FPS)); i = min(max(i, 0), len(self.f) - 1)
        return self.f[i]


class Still:
    """Foto com push-in suave, raios de sol e poeira."""
    def __init__(self, path, dur, z0=1.0, z1=1.14, fy=0.42):
        im = cv2.imread(path)
        s = W * 2 / im.shape[1]
        self.im = cv2.resize(im, (W * 2, int(im.shape[0] * s)), interpolation=cv2.INTER_LANCZOS4)
        self.dur, self.z0, self.z1, self.fy = dur, z0, z1, fy
        self.dust = [(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(1.5, 4), rng.uniform(-8, 8), rng.uniform(-20, -6), rng.uniform(0, 6.28)) for _ in range(70)]
    def get(self, t):
        p = ease(t / self.dur)
        z = self.z0 + (self.z1 - self.z0) * p
        ih, iw = self.im.shape[:2]
        sc = z * W / (iw / 2) / 2  # escala sobre a imagem 2x
        cx, cy = iw / 2, ih * self.fy
        M = np.float32([[sc, 0, W / 2 - cx * sc], [0, sc, H / 2 - cy * sc]])
        f = cv2.warpAffine(self.im, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
        # raios de sol varrendo
        yy, xx = np.mgrid[0:H:4, 0:W:4].astype(np.float32)
        beam = np.zeros_like(xx)
        for k, off in enumerate([0, 260, 520]):
            c = -300 + off + t * 90
            d = np.abs((xx - c) - yy * 0.55)
            beam += np.exp(-(d / (60 + 25 * k)) ** 2) * (0.22 - 0.05 * k)
        beam *= np.clip(1 - yy / H, 0, 1)
        beam = cv2.resize(beam, (W, H))
        f = np.clip(f.astype(np.float32) + beam[..., None] * np.array([150, 215, 255]), 0, 255).astype(np.uint8)
        # poeira dourada
        for (x, y, r, vx, vy, ph) in self.dust:
            px = int((x + vx * t) % W); py = int((y + vy * t) % H)
            a = 0.35 + 0.35 * math.sin(ph + t * 2)
            cv2.circle(f, (px, py), int(r), (190, 225, 255), -1, cv2.LINE_AA) if a > 0.45 else None
        return f


def ripple(a, b, p, cx=W / 2, cy=H * 0.55):
    """Transição de ondulação d'água entre dois quadros."""
    amp = math.sin(math.pi * p) * 22
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
    w = np.sin(r / 40 - p * 18) * amp
    nx = (xx - cx) / (r + 1); ny = (yy - cy) / (r + 1)
    mx = xx + nx * w; my = yy + ny * w
    A = cv2.remap(a, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    B = cv2.remap(b, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    k = ease((p - 0.2) / 0.6)
    out = A.astype(np.float32) * (1 - k) + B.astype(np.float32) * k
    glow = (np.sin(r / 40 - p * 18) * 0.5 + 0.5) ** 8 * math.sin(math.pi * p) * 32
    out += glow[..., None] * np.array([1.0, 0.95, 0.75])  # BGR, brilho aqua
    return np.clip(out, 0, 255).astype(np.uint8)


# bolhas globais (sobem nas transições e no fecho)
class Bubbles:
    def __init__(self, n=60):
        self.b = [(rng.uniform(40, W - 40), rng.uniform(0, 1), rng.uniform(5, 26), rng.uniform(0.6, 1.4), rng.uniform(0, 6.28)) for _ in range(n)]
    def draw(self, f, t, t0, dur, amount=1.0):
        p = (t - t0) / dur
        if p < 0 or p > 1: return f
        ov = f.copy()
        for (x, y0, r, sp, ph) in self.b:
            y = H * (1.15 - (y0 * 0.3 + p * sp * 1.3))
            if y < -40 or y > H + 40: continue
            xx = int(x + 18 * math.sin(ph + p * 9)); yy = int(y)
            cv2.circle(ov, (xx, yy), int(r), (255, 245, 220), max(2, int(r / 6)), cv2.LINE_AA)
            cv2.circle(ov, (xx - int(r * .35), yy - int(r * .35)), max(2, int(r * .22)), (255, 255, 255), -1, cv2.LINE_AA)
        a = amount * math.sin(math.pi * p) ** 0.6
        return cv2.addWeighted(ov, a, f, 1 - a, 0)


def text_layer(lines, t, t0, t1, y):
    """lines: [(texto, fonte, tamanho, cor_rgb, tracking)] -> RGBA com entrada por máscara."""
    if t < t0 - 0.05 or t > t1 + 0.05: return None
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    pin = eo((t - t0) / 0.55); pout = 1 - ease((t - (t1 - 0.4)) / 0.4)
    al = min(pin, pout)
    cy = y
    for i, (txt, fn, sz, col, tr) in enumerate(lines):
        f = ImageFont.truetype(FONT + fn, sz)
        # largura com tracking
        ws = [f.getlength(ch) + tr for ch in txt]; tw = sum(ws) - tr
        x = (W - tw) / 2
        di = eo((t - t0 - i * 0.12) / 0.6)
        dy = (1 - di) * 40
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
        for ch, wch in zip(txt, ws):
            ld.text((x, cy + dy), ch, font=f, fill=col + (int(255 * al * di),)); x += wch
        sh = lay.filter(ImageFilter.GaussianBlur(10)); sh_a = np.array(sh)
        sh_a[..., :3] = 0; sh_a[..., 3] = (sh_a[..., 3] * 0.55).astype(np.uint8)
        img = Image.alpha_composite(img, Image.fromarray(sh_a)); img = Image.alpha_composite(img, lay)
        cy += int(sz * 1.25)
    # linha de acento
    lw = int(140 * eo((t - t0 - 0.15) / 0.6) * al)
    if lw > 2:
        ImageDraw.Draw(img).rounded_rectangle(((W - lw) / 2, cy + 10, (W + lw) / 2, cy + 16), 3, fill=(111, 240, 255, int(255 * al)))
    return img


def over(f, rgba):
    if rgba is None: return f
    a = np.array(rgba).astype(np.float32); al = a[..., 3:4] / 255
    rgb = a[..., [2, 1, 0]]
    return np.clip(f.astype(np.float32) * (1 - al) + rgb * al, 0, 255).astype(np.uint8)


_vy = np.linspace(0, 1, H, dtype=np.float32)
SCRIM = (1 - 0.42 * np.clip((_vy - 0.62) / 0.3, 0, 1) ** 1.4)[:, None, None]


def grade(f, t):
    x = f.astype(np.float32) / 255
    if t < END0: x = x * SCRIM
    x = np.clip((x - 0.5) * 1.06 + 0.5, 0, 1)  # contraste leve
    return (x * 255).astype(np.uint8)


# ---------- montagem ----------
C = os.path.join(R, 'clips'); P = os.path.join(R, 'plates')
A = Clip(load_clip(f'{C}/a_gota.mp4'), 0.0)
B = Clip(load_clip(f'{C}/b_fachada.mp4'), 0.2)
Cc = Clip(load_clip(f'{C}/c_recepcao.mp4'), 0.8)
D = Clip(load_clip(f'{C}/d_piscina.mp4'), 0.0)
E = Still(f'{P}/p5_pilates_hq.jpg', 2.4, 1.02, 1.12, 0.47)
F = Still(f'{P}/p6_academia_hq.jpg', 2.6, 1.02, 1.12, 0.42)
G = Clip(D.f, 4.1)  # fundo subaquático do fecho


def fit_plate(path):
    im = cv2.imread(path)
    s = max(W / im.shape[1], H / im.shape[0])
    im = cv2.resize(im, (int(im.shape[1] * s) + 1, int(im.shape[0] * s) + 1), interpolation=cv2.INTER_AREA)
    y0 = (im.shape[0] - H) // 2; x0 = (im.shape[1] - W) // 2
    return im[y0:y0 + H, x0:x0 + W]


class Portal:
    """Cena de água com zoom no ponto de impacto; o reflexo é a próxima cena,
    que cresce na ondulação até ocupar a tela. flip=True deixa o reflexo de ponta-cabeça."""
    def __init__(self, src, refl, t0, dur, cx, cy, flip=False, zmax=2.3, ratio0=0.34, refl_cy=0.5):
        self.src, self.t0, self.dur, self.cx, self.cy = src, t0, dur, cx, cy
        self.zmax, self.ratio0, self.rcy = zmax, ratio0, refl_cy
        self.refl = (cv2.flip(refl, 0) if flip else refl).astype(np.float32)
        self.yy, self.xx = np.mgrid[0:H, 0:W].astype(np.float32)
    def get(self, t):
        base = self.src.get(t)
        zp = ease((t - self.t0) / self.dur)
        if zp <= 0: return base
        z = 1 + self.zmax * zp
        tx = self.cx + (W / 2 - self.cx) * zp; ty = self.cy + (H / 2 - self.cy) * zp
        M = np.float32([[z, 0, tx - z * self.cx], [0, z, ty - z * self.cy]])
        bz = cv2.warpAffine(base, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
        rp = ease((t - self.t0 - 0.05 * self.dur) / (1.02 * self.dur))
        if rp <= 0: return bz.astype(np.uint8)
        rx = 45 + rp * 1.75 * H; ry = rx * (self.ratio0 + (1 - self.ratio0) * rp)
        dx = (self.xx - tx) / rx; dy = (self.yy - ty) / ry
        d = np.sqrt(dx * dx + dy * dy)
        mask = np.clip(1 - (d - 0.5) / 0.5, 0, 1); mask = mask * mask * (3 - 2 * mask)
        amp = 26 * (1 - rp) ** 1.5 + 3
        wv = np.sin(d * rx / 22 - t * 11) * amp
        sc = 1.3 - 0.3 * rp  # o reflexo "se aproxima"
        sx = W / 2 + (self.xx - tx) / sc + wv * dx / (d + 1e-3)
        sy = H * self.rcy + (self.yy - ty) / sc + wv * dy / (d + 1e-3)
        rf = cv2.remap(self.refl, sx, sy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        water = np.array([150, 130, 40], np.float32)  # BGR turquesa
        rf = rf * (0.6 + 0.4 * rp) + water * (0.4 * (1 - rp))
        k = (0.15 + 0.85 * rp ** 1.4) * mask
        out = bz * (1 - k[..., None]) + rf * k[..., None]
        spec = np.clip(bz - 190, 0, None) * (0.9 * (1 - rp))  # brilhos da água por cima
        out += spec * mask[..., None]
        return np.clip(out, 0, 255).astype(np.uint8)


# gota -> fachada: reflexo de ponta-cabeça (só nesta)
PI = Portal(A, fit_plate(f'{P}/p2_fachada.png'), 0.9, 3.05, 0.48 * W, 0.38 * H, flip=True, zmax=2.3, ratio0=0.34, refl_cy=0.41)
# piscina (subaquático) -> Pilates: reflexo em pé
PD = Portal(D, E.get(0.0), 6.0, 1.4, 0.5 * W, 0.47 * H, flip=False, zmax=1.6, ratio0=0.55, refl_cy=0.5)


class Montage:
    """Cortes rápidos com punch-in (\"Tudo num só lugar\")."""
    def __init__(self, items, step):
        self.items, self.step = items, step
    def get(self, t):
        i = min(int(t / self.step), len(self.items) - 1)
        src, st = self.items[i]
        lt = t - i * self.step
        f = src.get(st + lt)
        z = 1.10 - 0.10 * eo(lt / self.step)
        M = cv2.getRotationMatrix2D((W / 2, H / 2), 0, z)
        return cv2.warpAffine(f, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


MT = Montage([(Cc, 3.4), (D, 2.0), (E, 2.0), (D, 6.0)], 0.375)

END0 = 26.1
SEG = [  # (inicio, fim, fonte)
    (0.0, 4.2, PI), (4.2, 8.8, B), (8.8, 12.2, Cc), (12.2, 19.6, PD),
    (19.6, 22.0, E), (22.0, 24.6, F), (24.6, END0, MT), (END0, 30.0, G)]
TR = 0.5  # duração da transição
TOTAL = 30.0

PO = 'Poppins-SemiBold.ttf'; PM = 'Poppins-Medium.ttf'
WHITE = (255, 255, 255); AQUA = (111, 240, 255)
TEXTS = [  # (t0, t1, y, linhas)
    (4.7, 8.5, 1430, [('GOIÂNIA · DESDE 2008', PM, 34, AQUA, 8), ('Fisio Aquática', PO, 88, WHITE, 0)]),
    (9.2, 12.0, 1430, [('RECEPÇÃO', PM, 34, AQUA, 8), ('Cuidado em cada detalhe', PO, 70, WHITE, 0)]),
    (12.6, 14.8, 1430, [('PISCINA AQUECIDA', PM, 34, AQUA, 8), ('e ozonizada', PO, 84, WHITE, 0)]),
    (15.1, 19.3, 1430, [('FISIOTERAPIA', PM, 34, AQUA, 8), ('Aquática', PO, 96, WHITE, 0)]),
    (19.9, 21.8, 1430, [('ESTÚDIO', PM, 34, AQUA, 8), ('Pilates com aparelhos', PO, 72, WHITE, 0)]),
    (22.3, 24.4, 1430, [('ORTOPEDIA ESPORTIVA', PM, 34, AQUA, 8), ('Reabilitação', PO, 90, WHITE, 0)]),
    (24.75, 26.0, 860, [('Tudo num', PO, 120, WHITE, 0), ('só lugar.', PO, 120, AQUA, 0)]),
]

logo = Image.open(LOGO).convert('RGBA'); lw = 560
logo = logo.resize((lw, int(logo.height * lw / logo.width)), Image.LANCZOS)
bub = Bubbles(70)


def endcard(f, t):
    lt = t - END0
    # fundo subaquático desfocado e escurecido levemente
    k = ease(lt / 0.8)
    bl = cv2.GaussianBlur(f, (0, 0), 1 + 9 * k)
    f = cv2.addWeighted(bl, 1, np.zeros_like(bl), 0, -18 * k)
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    pl = eo((lt - 0.5) / 0.9)
    if pl > 0:
        s = 0.86 + 0.14 * pl
        lg = logo.resize((int(logo.width * s), int(logo.height * s)), Image.LANCZOS)
        a = np.array(lg); a[..., 3] = (a[..., 3] * pl).astype(np.uint8); lg = Image.fromarray(a)
        img.alpha_composite(lg, ((W - lg.width) // 2, 560 - (lg.height - logo.height) // 2))
    d = ImageDraw.Draw(img)
    pc = eo((lt - 1.3) / 0.7)
    if pc > 0:
        f1 = ImageFont.truetype(FONT + PO, 54); txt = 'Agende sua avaliação'
        tw = f1.getlength(txt); bw, bh = tw + 110, 112
        x0 = (W - bw) / 2; y0 = 1140 + (1 - pc) * 40
        d.rounded_rectangle((x0, y0, x0 + bw, y0 + bh), 56, fill=(255, 255, 255, int(255 * pc)))
        d.text(((W - tw) / 2, y0 + 22), txt, font=f1, fill=(4, 34, 79, int(255 * pc)))
    pl2 = eo((lt - 1.7) / 0.7)
    if pl2 > 0:
        f2 = ImageFont.truetype(FONT + PM, 38); t2 = 'Setor Marista · Goiânia'
        d.text(((W - f2.getlength(t2)) / 2, 1290 + (1 - pl2) * 30), t2, font=f2, fill=(255, 255, 255, int(255 * pl2)))
    return over(f, img)


def frame_at(t):
    # qual segmento / transição
    for i, (s, e, src) in enumerate(SEG):
        if s <= t < e or (i == len(SEG) - 1 and t >= s):
            lt = t - s
            fr = src.get(lt)
            # transição de entrada (ondulação) nos primeiros TR/2 vindo do anterior
            if i > 0 and lt < TR / 2:
                ps, pe, prev = SEG[i - 1]
                a = prev.get(t - ps); p = 0.5 + lt / TR
                fr = ripple(a, fr, p)
            elif i < len(SEG) - 1 and e - t < TR / 2:
                ns, ne, nxt = SEG[i + 1]
                b = nxt.get(0.0); p = 0.5 - (e - t) / TR
                fr = ripple(fr, b, p)
            return fr
    return SEG[-1][2].get(t - SEG[-1][0])


p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                      '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', OUT], stdin=subprocess.PIPE)
N = int(TOTAL * FPS)
RNG = range(int(float(os.environ.get('T0', 0)) * FPS), int(float(os.environ.get('T1', TOTAL)) * FPS))
for n in RNG:
    t = n / FPS
    f = frame_at(t)
    f = grade(f, t)
    for (s, e, src) in SEG[1:]:  # bolhas sobem em cada transição
        f = bub.draw(f, t, s - 0.45, 1.1, 0.8)
    if t >= END0:
        f = bub.draw(f, t, END0, 3.2, 1.0)
        f = endcard(f, t)
    for (t0, t1, y, lines) in TEXTS:
        f = over(f, text_layer(lines, t, t0, t1, y))
    if t > TOTAL - 0.6:  # fade final leve
        f = (f.astype(np.float32) * (1 - 0.5 * ease((t - (TOTAL - 0.6)) / 0.6))).astype(np.uint8)
    p.stdin.write(f.tobytes())
    if n % 48 == 0: print(f'{t:.1f}s', flush=True)
p.stdin.close(); p.wait()
print('ok', OUT)
