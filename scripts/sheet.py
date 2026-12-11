import sys, os
from PIL import Image, ImageDraw
# usage: sheet.py out.png cols w file1 file2 ...
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
fs = sys.argv[4:]
ims = [Image.open(f).convert('RGB') for f in fs]
h = int(w * ims[0].height / ims[0].width)
rows = (len(ims) + cols - 1) // cols
S = Image.new('RGB', (cols * w, rows * (h + 14)), (20, 20, 20))
d = ImageDraw.Draw(S)
for i, (f, im) in enumerate(zip(fs, ims)):
    x, y = (i % cols) * w, (i // cols) * (h + 14)
    S.paste(im.resize((w, h)), (x, y + 14))
    d.text((x + 3, y + 1), os.path.basename(f), fill=(255, 255, 0))
S.save(out)
