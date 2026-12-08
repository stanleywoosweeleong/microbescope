"""App icon: a microscope field (eyepiece) with a purple and a pink rod and a green spore,
on the dark bench colour. Drawn at 4x and downsampled. Usage: python3 tools/make_icons.py"""
from PIL import Image, ImageDraw
import math, os
OUT = os.path.join(os.path.dirname(__file__), '..', 'icons')
os.makedirs(OUT, exist_ok=True)
BENCH = (30, 26, 22); RIM = (58, 51, 43); FIELD = (246, 241, 226)
PURPLE = (94, 55, 150); PINK = (210, 87, 127); SPORE = (243, 238, 247); GREEN = (78, 159, 98)

def rod(d, cx, cy, L, W, ang, fill):
    """capsule shape: polygon of a rounded rectangle rotated by ang degrees"""
    pts = []
    a = math.radians(ang)
    for side in (1, -1):
        for t in range(0, 181, 10):
            th = math.radians(t) + (0 if side == 1 else math.pi) - math.pi / 2
            x = side * (L / 2 - W / 2) + math.cos(th) * W / 2
            y = math.sin(th) * W / 2
            pts.append((cx + x * math.cos(a) - y * math.sin(a), cy + x * math.sin(a) + y * math.cos(a)))
    d.polygon(pts, fill=fill)

def draw(size, maskable=False, rounded=True):
    S = size * 4
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if maskable or not rounded:
        d.rectangle([0, 0, S, S], fill=BENCH)
    else:
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=BENCH)
    r = S * (0.34 if maskable else 0.42)
    c = S / 2
    d.ellipse([c - r, c - r, c + r, c + r], fill=RIM)
    rf = r * 0.84
    d.ellipse([c - rf, c - rf, c + rf, c + rf], fill=FIELD)
    u = rf
    rod(d, c - 0.18 * u, c - 0.12 * u, 0.95 * u, 0.30 * u, -22, PURPLE)
    sx, sy = c - 0.38 * u * math.cos(math.radians(22)) + 0.0, c - 0.12 * u + 0.38 * u * math.sin(math.radians(22)) * 0.2
    d.ellipse([c - 0.42 * u, c - 0.10 * u - 0.07 * u + 0.08 * u, c - 0.24 * u, c + 0.0 * u + 0.08 * u], fill=SPORE)
    rod(d, c + 0.22 * u, c + 0.30 * u, 0.80 * u, 0.26 * u, 28, PINK)
    g = 0.13 * u
    for dx, dy in ((0.36, -0.42), (0.52, -0.30), (0.46, -0.52)):
        d.ellipse([c + dx * u - g / 2, c + dy * u - g / 2, c + dx * u + g / 2, c + dy * u + g / 2], fill=GREEN)
    return im.resize((size, size), Image.LANCZOS)

draw(192).save(os.path.join(OUT, 'icon-192.png'))
draw(512).save(os.path.join(OUT, 'icon-512.png'))
draw(512, maskable=True).save(os.path.join(OUT, 'icon-maskable-512.png'))
draw(180, rounded=False).convert('RGB').save(os.path.join(OUT, 'apple-touch-icon.png'))
draw(32).save(os.path.join(OUT, 'favicon-32.png'))
print('icons written')
