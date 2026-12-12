# spectrograms from v9cshot's spec_<k>.json: python3 spectro.py <dir> <out.png>  (one strip per track, log frequency, time across)
import json, sys, os, math
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]
keys = ['0', '1', '2', '3', '4', '5', '6', '7', 'menu']
names = ['ORMAN', 'BATAKLIK', 'SAAT', 'KRISTAL', 'KUL', 'ERLIK', 'BUZUL', 'TAKLAMAKAN', 'MENU']
strips = []
for k, nm in zip(keys, names):
    f = os.path.join(src, 'spec_%s.json' % k)
    if not os.path.exists(f): continue
    d = json.load(open(f)); S = d['spec'][:1000]
    W, H = len(S), len(S[0])
    mx = max(max(r) for r in S) or 1
    im = Image.new('RGB', (W, H * 2 + 14), (0, 0, 0))
    px = im.load()
    for x, row in enumerate(S):
        for b, v in enumerate(row):
            db = 20 * math.log10(v / mx + 1e-6); c = max(0.0, min(1.0, (db + 60) / 60))
            col = (int(255 * min(1, c * 1.6)), int(255 * max(0, c * 1.4 - 0.4)), int(255 * max(0, c * 2 - 1.2)))
            for yy in range(2): px[x, 14 + (H - 1 - b) * 2 + yy] = col
    ImageDraw.Draw(im).text((4, 1), nm + '  (%d s shown)' % (W // 50), fill=(255, 255, 255))
    strips.append(im)
Wm = max(s.width for s in strips)
sheet = Image.new('RGB', (Wm, sum(s.height + 4 for s in strips)), (30, 30, 30))
y = 0
for s in strips: sheet.paste(s, (0, y)); y += s.height + 4
sheet.save(out); print(out, sheet.size)
