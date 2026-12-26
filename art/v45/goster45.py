"""python goster45.py out.png S name… : paints w/<name>.npz and lays them side by side, twice as large"""
import sys; from kit45 import *; from PIL import Image
o, S, L = sys.argv[1], int(sys.argv[2]), sys.argv[3:]; I = [paint(f'w/{n}.npz', S) for n in L]
for n, i in zip(L, I): i.save(f'w/{n}.png')
W = Image.new('RGBA', (sum(i.width * 3 + 12 for i in I), max(i.height for i in I) * 3), (74, 48, 34, 255)); x = 0
for i in I: q = i.resize((i.width * 3, i.height * 3), 0); W.alpha_composite(q, (x, 0)); x += q.width + 12
W.convert('RGB').save(o)
