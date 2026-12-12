# compose outfitsheet.js pictures: one row per character, four outfits side by side
import sys, os, glob
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
fs = sorted(glob.glob(os.path.join(src, 'o*_*.png')))
rows = sorted({os.path.basename(f)[1:3] for f in fs})
im0 = Image.open(fs[0]); w, h = im0.size; s = 0.5
W, H = int(w * s), int(h * s)
sheet = Image.new('RGB', (W * 4, H * len(rows)), (20, 16, 30))
for r, row in enumerate(rows):
    for k in range(4):
        f = os.path.join(src, f'o{row}_{k}.png')
        if os.path.exists(f): sheet.paste(Image.open(f).convert('RGB').resize((W, H)), (k * W, r * H))
sheet.save(out); print(out, sheet.size)
