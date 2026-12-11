#!/usr/bin/env python3
"""App icons from the two hero close-ups in app/ikon_kaynak (made by scripts/iconshot.js).

head_a: close head shot  -> web/iOS icons (square, full bleed)
head_d: wider head shot  -> PWA maskable icon and the Android adaptive-icon foreground
Every icon is downsampled to a coarse pixel grid and scaled back up with nearest neighbour,
so it reads as pixel art like the game.
"""
import os
from PIL import Image, ImageEnhance

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'app', 'ikon_kaynak')
WEB = os.path.join(ROOT, 'app', 'www', 'icons')
RES = os.path.join(ROOT, 'android', 'app', 'src', 'main', 'res')


def load(name):
    im = Image.open(os.path.join(SRC, name)).convert('RGB')
    im = ImageEnhance.Contrast(im).enhance(1.18)
    return ImageEnhance.Color(im).enhance(1.25)


def pix(im, box, grid, size):
    return im.crop(box).resize((grid, grid), Image.BOX).resize((size, size), Image.NEAREST)


def save(im, *parts):
    p = os.path.join(*parts)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    im.save(p, optimize=True)


a, d = load('head_a.png'), load('head_d.png')
BOX_A = (25, 170, 355, 500)      # helmet, plume and mask fill the square
BOX_M = (0, 125, 390, 515)       # same shot, wider: the head sits inside the maskable safe circle
BOX_F = (30, 220, 360, 550)      # wider shot: adaptive foreground, launchers show its middle two thirds

std = pix(a, BOX_A, 66, 1024)
for s in (512, 192, 180):
    save(std.resize((s, s), Image.NEAREST if 1024 % s == 0 else Image.LANCZOS), WEB, 'icon-%d.png' % s)
save(pix(a, BOX_M, 78, 1024).resize((512, 512), Image.NEAREST), WEB, 'icon-maskable-512.png')

# Android: legacy square launcher icons + adaptive foreground (108 dp canvas)
DENS = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}
fg = pix(d, BOX_F, 72, 864)
for k, m in DENS.items():
    save(std.resize((round(48 * m),) * 2, Image.LANCZOS), RES, 'mipmap-' + k, 'ic_launcher.png')
    save(fg.resize((round(108 * m),) * 2, Image.LANCZOS if m % 1 else Image.NEAREST), RES, 'mipmap-' + k, 'ic_launcher_fg.png')
print('icons ok')
