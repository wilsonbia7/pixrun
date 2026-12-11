# montage of charsheet.js output: one row per character (front 3/4, back 3/4, head)
import sys, os, re
from PIL import Image
d, out = sys.argv[1], sys.argv[2]
ids = sorted({int(m.group(1)) for f in os.listdir(d) for m in [re.match(r'c(\d+)_a\.png', f)] if m})
if len(sys.argv) > 3: ids = [int(x) for x in sys.argv[3].split(',')]
ims = [[Image.open(os.path.join(d, f'c{i}_{k}.png')) for k in 'abh'] for i in ids]
w, h = ims[0][0].size; s = 0.5
W, H = int(w * s), int(h * s)
sheet = Image.new('RGB', (W * 3, H * len(ids)), (20, 16, 30))
for r, row in enumerate(ims):
    for c, im in enumerate(row): sheet.paste(im.resize((W, H), Image.LANCZOS), (c * W, r * H))
sheet.save(out); print(out, sheet.size)
