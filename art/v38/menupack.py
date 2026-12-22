"""python3 art/v38/menupack.py → scripts/v38menuart.js: the start screen's sheets on the art grid (340 x 680 art pixels): sky, three drifts of cloud,
the far land, the giant, the ledge, and what may move in them (falls, river, grass). Lossless webp, few colours."""
import os, sys, io, base64, numpy as np; from PIL import Image, ImageFilter
H_ = os.path.dirname(os.path.abspath(__file__)); os.chdir(H_); from sky import *; import sky as SK; from pix import quant
W, H, TOP, SX = 340, 680, 35, 35; HZ = .425 * 585 + TOP; SUN = (.665 * 270 + SX, .355 * 585 + TOP)
def b64(im): b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=6); return base64.b64encode(b.getvalue()).decode()
def rgba(c, a): return Image.fromarray(np.concatenate([np.clip(c, 0, 255), (a * 255)[..., None]], -1).astype('uint8'))
def box(p): im = Image.open(p); return np.asarray(im.convert('RGBA'), float).reshape(H, 2, W, 2, 4).swapaxes(1, 2).reshape(H, W, 4, 4)
def pop(s): m = s.mean(-1, keepdims=True); s = np.clip(m + (s - m) * 1.12, 0, 255); return (s - 128) * 1.06 + 126
def sharp(c, k=85): return np.asarray(Image.fromarray(np.clip(c, 0, 255).astype('uint8')).filter(ImageFilter.UnsharpMask(1.1, k, 1)), float)
Y, X = np.mgrid[0:H, 0:W].astype(float); O = {}; info = {}
def skyc():
    S = 270; A = ramp((Y - TOP) / (585 * .425), [(-.3, 0x201e4c), (0, 0x2c2a5e), (.22, 0x4c3a7c), (.45, 0x94508c), (.66, 0xe07478), (.84, 0xffa864), (1.0, 0xffdc92), (3, 0xffdc92)]); d = np.hypot(X - SUN[0], Y - SUN[1]) / S; A += np.exp(-d * 5)[..., None] * np.array([90, 60, 20]) + np.exp(-d * 1.8)[..., None] * np.array([40, 14, -6]); core = np.clip((.062 - d) * S / 1.5, 0, 1)[..., None]; A = A * (1 - core) + core * np.array([255, 246, 208]); return quant(pop(A)[:320], 40, 12)
O['sky'] = Image.fromarray(np.clip(skyc(), 0, 255).astype('uint8'))
def clouds(name, L, S, seed_flat=.8):   # a long strip that meets itself; L: heaps (x, y, half width, height, heads, seed) in art pixels of the picture
    w2, h2 = 512, 330; keep = {}; Y0, X0 = np.mgrid[0:h2, 0:w2].astype(float); A = np.zeros((h2, w2, 3)); AL = np.zeros((h2, w2)); u = 270
    for cx, cy, Wd, Hg, n, seed, fl in L:
        r = np.random.default_rng(seed); s_ = Hg * u; Z = np.zeros((h2, w2)); nx, ny = [(noise(w2, h2, .9 * w2 / 270 / Hg, seed + q, 4) - .5) * s_ * k for q, k in ((40, 1.1), (60, .9))]; X_, Y_ = X0 + nx, Y0 + ny; cx_, cy_ = cx * u + SX, cy * 585 + TOP
        for i in range(n): t = r.uniform(-1, 1); k = 1 - abs(t) ** 1.7; x = cx_ + t * Wd * u; ra = r.uniform(.35, 1) * s_ * (.35 + .65 * k); y0 = cy_ - k * s_ * r.uniform(0, 1.25); Z = np.maximum(Z, np.sqrt(np.clip(1 - ((X_ - x) / ra) ** 2 - ((Y_ - y0) / (ra * fl)) ** 2, 0, 1)) * ra)
        for i in range(n * 7):
            t = r.uniform(-1, 1); k = 1 - abs(t) ** 1.7; x = int(cx_ + t * Wd * u); y0 = int(cy_ - k * s_ * r.uniform(0, 1.9)); ra = r.uniform(.07, .30) * s_
            if 0 <= x < w2 and 0 <= y0 < h2 and Z[y0, x] > 0: q = 1 - ((X_ - x) / ra) ** 2 - ((Y_ - y0) / ra) ** 2; Z = np.where(q > 0, np.maximum(Z, Z[y0, x] * .97 + np.sqrt(np.clip(q, 0, 1)) * ra * .38), Z)
        nz = noise(w2, h2, 30, seed + 1, 3); Z2 = soft(Z, 1) + ((nz - .5) * .10 + (noise(w2, h2, 2.6 * w2 / 270 / Hg, seed + 80, 3) - .5) * .16) * s_ * (Z > 0); a = (Z2 > s_ * .10) & (Y0 < cy_ + s_ * .16 * (nz * 2 - .4)); gy, gx = np.gradient(Z2); N = np.stack([-gx, -gy, np.full_like(gx, .75)], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True)
        sx = SUN[0] + (np.clip(cx_, 0, 340) - SUN[0]) * .0; Lt = np.stack([sx - X0, SUN[1] - Y0, np.full_like(X0, 27.)], -1); Lt /= np.linalg.norm(Lt, axis=-1, keepdims=True); d = np.hypot(X0 - sx, Y0 - SUN[1]) / u; l = np.clip((N * Lt).sum(-1) * .5 + .5, 0, 1); l = np.clip(l * .62 + .38 * np.clip((cy_ - Y0) / (s_ * 1.6), 0, 1) + np.exp(-d * 4) * .25, 0, 1); A[a] = ramp(l, S)[a]; AL[a] = 1
    # a lone speck of cloud is dirt
    p = np.pad(AL, 1); AL = AL * (sum(p[a:a + h2, b:b + w2] for a, b in ((0, 1), (2, 1), (1, 0), (1, 2))) > 1); c = quant(sharp(pop(A), 60), 26, 5); ys = np.where(AL.any(1))[0]; y0, y1 = ys[0], ys[-1] + 1; O[name] = rgba(c[y0:y1], AL[y0:y1]); info[name] = int(y0)
far = [(0, 0xb0587c), (.45, 0xd87278), (.7, 0xf69a6c), (.9, 0xffcf86), (1, 0xffedb8)]; mid = [(0, 0x5c3a74), (.35, 0x8a4a82), (.58, 0xc8647e), (.78, 0xf5966c), (.93, 0xffd08a), (1, 0xfff0c0)]; near = [(0, 0x3a2e62), (.35, 0x5c3e7a), (.6, 0x9a5286), (.8, 0xe07a78), (.94, 0xffb878), (1, 0xffe4a8)]
clouds('c1', [(.20, .335, .30, .055, 26, 1, .8), (.86, .350, .30, .050, 22, 2, .8), (.55, .372, .42, .026, 30, 3, .8), (1.42, .345, .26, .045, 24, 4, .8)], far)
clouds('c2', [(.95, .255, .32, .115, 34, 5, .8), (.24, .235, .30, .115, 36, 6, .8), (.60, .165, .18, .035, 14, 8, .5), (1.48, .20, .20, .07, 22, 7, .7)], mid)
clouds('c3', [(1.02, .105, .38, .115, 34, 9, .8), (.22, .070, .30, .085, 30, 10, .8), (1.55, .05, .15, .05, 18, 12, .7)], near)
def land(n, k, dith):   # a rendered sheet with its air
    c = box(f'w/m_{n}_rgb.png'); a = c[..., 3:].mean(2) / 255; rgb = (c[..., :3] * c[..., 3:]).sum(2) / np.maximum(1, c[..., 3:].sum(2)); al = a[..., 0] > .5
    z = np.asarray(Image.open(f'w/m_{n}_haze.png')); z = z[..., 0] if z.ndim == 3 else z; z = z.astype(float) / (65535 if z.max() > 255 else 255); z = z.reshape(H, 2, W, 2).swapaxes(1, 2).reshape(H, W, 4); z = np.median(z, -1); D = 10 ** (z / .23)
    q = np.exp(-np.hypot((X - SUN[0]) / 270, (Y - SUN[1]) / 585 * 1.6) * 2.4)[..., None]; air = H3(0x7c5c98) * (1 - q) + H3(0xffbe7c) * q; yy = (Y - TOP) / 585; low = np.clip((yy - .425) / .16, 0, 1); f = 1 - np.exp(-np.maximum(0, D - 60) / (5200 + 1200 * low)); f = f + .34 * low * (D > 300) * np.exp(-((D - 900) / 900) ** 2) * (1 - f); f = np.clip(f, 0, .86)[..., None] * (D > 60)[..., None]; rgb = rgb * (1 - f) + air * f
    if n == 'ledge': rgb = rgb * (1 - np.exp(-(((X - SX - 127) / 70) ** 2 + ((Y - TOP - 475) / 9.4) ** 2))[..., None] * .55)
    rgb[~al] = rgb[al].mean(0); return quant(sharp(pop(rgb)), k, dith), al
def mask(n): m = box(f'w/m_{n}_mask.png')[..., :3].mean(2); return m > 110
c, al = land('far', 72, 9); m = mask('far'); O['far'] = rgba(c, al); far_m = m & al[..., None]
c, al = land('giant', 28, 6); ys, xs = np.where(al); g = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); O['giant'] = rgba(c, al).crop(g); info['giant'] = [int(v) for v in g[:2]]
c, al = land('ledge', 64, 7); ml = mask('ledge'); ys = np.where(al.any(1))[0]; y0 = int(ys[0]); O['ledge'] = rgba(c, al).crop((0, y0, W, H)); info['ledge'] = y0
M = np.zeros((H, W, 3), 'uint8'); M[..., 0] = far_m[..., 0] * 255; M[..., 1] = far_m[..., 1] * 255; M[..., 2] = (ml[..., 2] & al) * 255; O['mk'] = Image.fromarray(M)
# the bent grass blades of the ledge sway: rows of the mask say how far
js = "/* ===== V38 · the start screen's sheets, made by art/v38/menupack.py: [width, height, webp]; at: upper left corners on the 340 x 680 grid ===== */\nconst CLF = { w: %d, h: %d, top: %d, sun: [%.1f, %.1f], eye: [62, 46], at: %s };\nconst CLFP = {\n%s\n};\n" % (W, H, TOP, *SUN, str(info).replace("'", ''), ',\n'.join("  %s: [%d, %d, '%s']" % (n, *i.size, b64(i)) for n, i in O.items())); open('../../scripts/v38menuart.js', 'w').write(js)
print({n: (i.size, len(b64(i)) // 1024) for n, i in O.items()}, info, len(js) // 1024, 'KB')
A = Image.new('RGBA', (W, H)); A.paste(O['sky'], (0, 0)); [A.alpha_composite(O[k].crop((0, 0, W, O[k].height)), (0, info[k])) for k in ('c1', 'c2', 'c3')]; A.alpha_composite(O['far']); A.alpha_composite(O['giant'], tuple(info['giant'])); A.alpha_composite(O['ledge'], (0, y0)); A.save('w/menu_all.png'); B = Image.new('RGB', (W * 3 + 12, H)); B.paste(A.convert('RGB'), (0, 0)); B.paste(O['mk'], (W + 6, 0)); C = Image.new('RGBA', (W, H), (60, 60, 90, 255)); C.alpha_composite(O['far']); B.paste(C.convert('RGB'), (2 * W + 12, 0)); B.save('w/t.png')
