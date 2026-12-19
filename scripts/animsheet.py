# V29: lays animsheet.js frames out in rows: run, lane, lane2, jump, slide
import sys, os
from PIL import Image
d, out = sys.argv[1], sys.argv[2]
rows = os.environ.get('ROWS', 'run,lane,lane2,jump,slide').split(',')
cw, chh = int(os.environ.get('CW', 150)), int(os.environ.get('CW', 150)) * 2
sheet = Image.new('RGB', (cw * 10, chh * len(rows)), (20, 20, 24))
for r, name in enumerate(rows):
    for i in range(10):
        p = os.path.join(d, f'{name}_{i}.png')
        if not os.path.exists(p): continue
        im = Image.open(p).convert('RGB'); w, h = im.size
        im = im.crop((w // 2 - 120, 60, w // 2 + 120, 540)).resize((cw, chh))
        sheet.paste(im, (i * cw, r * chh))
sheet.save(out)
