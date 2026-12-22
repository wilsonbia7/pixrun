"""python3 art/v38/packui.py → scripts/v38uiart.js: the modelled pieces of the interface on the art grid (one picture pixel = one art pixel)"""
import os, io, base64, numpy as np; from PIL import Image, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); os.chdir(H); from pix import quant
def cut(p, w, k=40, line=True, own=False):   # w: how wide on the grid
    im = Image.open(p).convert('RGBA'); a = np.asarray(im, float); bb = (0, 0) + im.size if own else im.getbbox(); h = round(w * (bb[3] - bb[1]) / (bb[2] - bb[0])); q = np.asarray(Image.fromarray(np.concatenate([a[..., :3] * a[..., 3:] / 255, a[..., 3:]], -1).astype('uint8')).crop(bb).resize((w, h), Image.BOX), float); al = q[..., 3:]; c = q[..., :3] / np.maximum(1, al) * 255; s = al[..., 0] > 120
    c = quant(np.asarray(Image.fromarray(np.clip(c, 0, 255).astype('uint8')).filter(ImageFilter.UnsharpMask(1, 90, 1))).astype(float), k); s = np.pad(s, 3); c = np.pad(c, ((3, 3), (3, 3), (0, 0))); e = np.zeros_like(s)
    if line: e = ~s & (np.roll(s, 1, 0) | np.roll(s, -1, 0) | np.roll(s, 1, 1) | np.roll(s, -1, 1) | np.roll(s, 2, 0))
    c[e] = (20, 10, 22); I = Image.fromarray(np.concatenate([c, ((s | e) * 255)[..., None]], -1).astype('uint8')); return I.crop(I.getbbox())
def b64(im): b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=6, exact=False); return base64.b64encode(b.getvalue()).decode()
if __name__ == '__main__':
    A = {'kos': cut('raw/kos_raw.png', 172, 56, own=True), 'bar': cut('raw/bar_raw.png', 270, 48, False, True), 'tag': cut('raw/tagl_raw.png', 84, 36)}
    for n in ('pazar', 'kahraman', 'oba', 'patron', 'yurt'): A['n_' + n] = cut(f'raw/n_{n}_raw.png', 27 if n == 'oba' else 27 if n != 'kahraman' else 22, 28)
    o = "/* ===== V38 · modelled pieces on the art grid, made by art/v38/packui.py: [width, height, webp] ===== */\nconst UI38 = {\n" + ',\n'.join("  %s: [%d, %d, '%s']" % (n, *i.size, b64(i)) for n, i in A.items()) + '\n};\n'; open('../../scripts/v38uiart.js', 'w').write(o); print({n: i.size for n, i in A.items()}, len(o))
    S = Image.new('RGBA', (280, 260), (80, 60, 90, 255)); y = 0
    for n, i in A.items(): S.alpha_composite(i, (0 if not n.startswith('n_') else 30 * list(A).index(n) - 90, y)); y += 0 if n.startswith('n_') else i.height + 4
    S.resize((1120, 1040), 0).save('w/t.png')
