"""Lays sky, land, haze and hero together. comp.py <scale> → w/full.png (smooth, before the pixels)"""
import sys, numpy as np; from PIL import Image, ImageFilter; from sky import *
def load(tag='', w=None):
    I = [Image.open(f'w/s_{k}.png') for k in ('bg', 'haze', 'hero' + tag)]; w = w or I[0].width; h = round(w * 585 / 270); hz = .425; return w, h, hz, I
def back(w, h, hz, I):
    S, d = sky(w, h, hz, SUNP); sx, sy = SUNP[0] * w, SUNP[1] * h; Y, X = np.mgrid[0:h, 0:w]
    core = np.clip((.062 - d) * w / 1.5, 0, 1)[..., None]; S = S * (1 - core) + core * np.array([255, 246, 208]); S = np.clip(S, 0, 255)
    B = np.asarray(I[0].resize((w, h), Image.LANCZOS), float); a = B[..., 3:] / 255; c = B[..., :3]; z = np.asarray(I[1].convert('I;16') if I[1].mode == 'I;16' else I[1].convert('RGB'), float); z = z[..., 0] if z.ndim == 3 else z; z = np.asarray(Image.fromarray((z / z.max() if z.max() > 255 else z / 255).astype('f')).resize((w, h), Image.BILINEAR)); D = 10 ** (z / .23)
    # the air: gold towards the sun, violet away from it, thicker low in the valley
    q = np.exp(-np.hypot((X - sx) / w, (Y - sy) / h * 1.6) * 2.4)[..., None]; air = H3(0x7c5c98) * (1 - q) + H3(0xffbe7c) * q; low = np.clip((Y / h - hz) / .16, 0, 1); f = 1 - np.exp(-np.maximum(0, D - 60) / (5200 + 1200 * low)); f = f + .34 * low * (D > 300) * np.exp(-((D - 900) / 900) ** 2) * (1 - f); f = np.clip(f, 0, .86)[..., None] * (D > 60)[..., None]; c = c * (1 - f) + air * f
    O = S * (1 - a) + c * a; return O, d, D * (a[..., 0] > .5)
SUNP = (.665, .355)
if __name__ == '__main__':
    tag = sys.argv[1] if len(sys.argv) > 1 else ''; w, h, hz, I = load(tag); O, d, D = back(w, h, hz, I); H = np.asarray(I[2].resize((w, h), Image.LANCZOS), float); a = H[..., 3:] / 255; Y, X = np.mgrid[0:h, 0:w]
    sh = np.exp(-(((X / w - .46) / .22) ** 2 + ((Y / h - .765) / .016) ** 2))[..., None] * .55; O = O * (1 - sh); O = O * (1 - a) + H[..., :3] * a
    g = Image.fromarray(np.clip(O, 0, 255).astype('uint8')); b = np.asarray(g.filter(ImageFilter.GaussianBlur(w / 40)), float) / 255; O = 255 * (1 - (1 - O / 255) * (1 - np.clip(b - .5, 0, 1) * .55)); Image.fromarray(np.clip(O, 0, 255).astype('uint8')).save(f'w/full{tag}.png')
