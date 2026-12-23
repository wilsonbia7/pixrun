"""Woven pictures: the kaftan's silk and the cape. Each gives (colours, where the thread is gold)."""
import numpy as np, math
try: from PIL import Image, ImageDraw
except ImportError: pass
H3 = lambda c: ((c >> 16) & 255, (c >> 8) & 255, c & 255)
def spiral(d, x, y, r, a0, turns, s, w, f):   # a curl whose line thins out
    P = []
    for i in range(90): t = i / 89; a = a0 + s * turns * 2 * math.pi * t; q = r * (1 - t) ** .8; P.append((x + math.cos(a) * q, y + math.sin(a) * q))
    for i in range(89): k = w * (1 - .6 * i / 89); d.line([P[i], P[i + 1]], fill=f, width=max(1, int(k))); d.ellipse([P[i][0] - k / 2, P[i][1] - k / 2, P[i][0] + k / 2, P[i][1] + k / 2], fill=f)
def tree(d, cx, cy, s, f):   # the tree of life with ram's horns, mirrored
    L = lambda P, w: (d.line([(cx + x * s, cy + y * s) for x, y in P], fill=f, width=max(1, int(w * s)), joint='curve'), [d.ellipse([cx + x * s - w * s / 2, cy + y * s - w * s / 2, cx + x * s + w * s / 2, cy + y * s + w * s / 2], fill=f) for x, y in P])
    L([(0, 1.05), (0, -.75)], .085)
    for y, w, r in ((.62, .62, .20), (.18, .54, .18), (-.24, .42, .15)):
        for q in (-1, 1):
            C = [(q * w * t, y + .16 - .42 * math.sin(math.pi * t * .62)) for t in np.linspace(0, 1, 24)]; L(C, .062); ex, ey = C[-1]; spiral(d, cx + (ex) * s, cy + (ey + r * .95) * s, r * s, -math.pi / 2, 1.35, q, .058 * s, f)
    D = lambda x, y, r: d.polygon([(cx + x * s, cy + (y - r * 1.35) * s), (cx + (x + r) * s, cy + y * s), (cx + x * s, cy + (y + r * 1.35) * s), (cx + (x - r) * s, cy + y * s)], fill=f)
    D(0, -.93, .13); D(0, 1.05, .10); [D(q * .27, .86, .06) for q in (-1, 1)]
def border(d, x0, y0, x1, y1, n, f, w, vert=False):   # a running band of horns between two lines
    for i in range(n):
        for q in (-1, 1):
            if vert: h = (y1 - y0) / n; cy = y0 + h * (i + .5); m = (x0 + x1) / 2; r = (x1 - x0) * .24; spiral(d, m, cy + q * h * .23, r, 0 if q > 0 else math.pi, 1.1, q, w, f); d.line([(m + (x1 - x0) * .24, cy), (m + r, cy + q * h * .23)], fill=f, width=int(w))
            else: h = (x1 - x0) / n; cx = x0 + h * (i + .5); m = (y0 + y1) / 2; r = (y1 - y0) * .24; spiral(d, cx + q * h * .23, m, r, math.pi / 2, 1.1, -q, w, f); d.line([(cx, m + (y1 - y0) * .24), (cx + q * h * .23, m + r)], fill=f, width=int(w))
def weave(C, G, base, base2, gold, gold2, seed):
    h, w = G.shape; r = np.random.default_rng(seed); n = np.asarray(Image.fromarray((r.random((h // 48, w // 48)) * 255).astype('uint8')).resize((w, h), Image.BICUBIC), float) / 255; fine = r.random((h, w)) * .10 + .92; A = (np.array(H3(base)) * n[..., None] + np.array(H3(base2)) * (1 - n[..., None])); A = A * (1 - C[..., None]) + C[..., None] * A * np.array([1.35, 1.3, 1.25]); g = np.array(H3(gold)) * n[..., None] + np.array(H3(gold2)) * (1 - n[..., None]); A = A * (1 - G[..., None]) + g * G[..., None]; return np.clip(A * fine[..., None], 0, 255)
def cape(b1=0x9a1c1e, b2=0x6c1018, g1=0xe8b050, g2=0xc08030):   # u across, v down; madder red, a border of horns and the tree in the middle
    w, h = 1536, 1920; I = Image.new('L', (w, h), 0); d = ImageDraw.Draw(I); K = Image.new('L', (w, h), 0); k = ImageDraw.Draw(K); b = 150
    k.rectangle([0, 0, b, h], fill=150); k.rectangle([w - b, 0, w, h], fill=150); k.rectangle([0, h - b - 30, w, h], fill=150)
    for x in (16, b - 22, w - b + 8, w - 30): d.rectangle([x, 0, x + 14, h - (16 if x in (16, w - 30) else b + 8)], fill=255)
    for y in (h - 30, h - b - 22): d.rectangle([16 if y == h - 30 else b - 22, y, w - 16 if y == h - 30 else w - b + 22, y + 14], fill=255)
    border(d, 34, 40, b - 26, h - b - 40, 12, 255, 13, True); border(d, w - b + 26, 40, w - 34, h - b - 40, 12, 255, 13, True); border(d, b, h - b - 4, w - b, h - 34, 9, 255, 13)
    tree(d, w / 2, h * .47, 440, 255)
    for i in range(7):
        for q in range(9):
            x, y = b + 90 + i * 176 + 88 * (q % 2), 120 + q * 190
            if abs(x - w / 2) < 420 and 330 < y < 1430 or x > w - b - 60: continue
            r = 19; d.polygon([(x, y - r * 1.4), (x + r, y), (x, y + r * 1.4), (x - r, y)], fill=230)
    G, C = np.asarray(I, float) / 255, np.asarray(K, float) / 255 * -.75; A = weave(np.zeros_like(C), G, b1, b2, g1, g2, 1); A = np.where((C[..., None] < 0) & (G[..., None] < .5), A * np.array([.42, .36, .60]), A); return A, G
def kaftan(b1=0x24586a, b2=0x163c4c, r1=0x8a1c20, r2=0x641018, g1=0xe0ac50, g2=0xb87c30):   # teal silk with roundels, a red and gold hem
    w, h = 3840, 960; I = Image.new('L', (w, h), 0); d = ImageDraw.Draw(I); K = Image.new('L', (w, h), 0); k = ImageDraw.Draw(K); b = 150; k.rectangle([0, h - b, w, h], fill=255); k.rectangle([0, 0, 96, h], fill=255); k.rectangle([w - 96, 0, w, h], fill=255)
    for y in (h - 22, h - b): d.rectangle([0, y, w, y + 13], fill=255)
    for x in (8, 84, w - 96, w - 20): d.rectangle([x, 0, x + 12, h], fill=255)
    border(d, 100, h - b + 16, w - 100, h - 24, 27, 255, 12)
    for i in range(20):
        for q in range(4):
            x, y = 190 + i * 185 + 92 * (q % 2), 90 + q * 205
            if x > w - 150 or y > h - b - 60: continue
            d.ellipse([x - 58, y - 58, x + 58, y + 58], outline=235, width=8); tree(d, x, y + 3, 40, 235)
    G, C = np.asarray(I, float) / 255, np.asarray(K, float) / 255; A = weave(np.zeros_like(C), G, b1, b2, g1, g2, 2); r = weave(np.zeros_like(C), G, r1, r2, g1, g2, 3); return np.where(C[..., None] > .5, r, A), G
if __name__ == '__main__': S = [Image.fromarray(f()[0].astype('uint8')) for f in (cape, kaftan)]; o = Image.new('RGB', (1540, 960)); o.paste(S[0].resize((768, 960)), (0, 0)); o.paste(S[1].resize((768, 320)), (772, 0)); o.save('w/tex.png')
