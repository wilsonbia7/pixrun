"""look: python3 menubak45.py out.png <hero…> : the sheets' first frame with the outfits laid on"""
import sys, json, os, numpy as np; from PIL import Image
H_ = os.path.dirname(os.path.abspath(__file__)); I = []
for h in sys.argv[2:]:
    b = np.asarray(Image.open(f'{H_}/../v42/w/mh_{h}.webp').convert('RGBA').crop((0, 0, 512, 744))).copy(); b[..., 3] = (b[..., 3] > 0) * 255; x, y, r = json.load(open(f'{H_}/w/mg/{h}.json'))
    for n in ('kis', 'kul', 'toren'): c = b.copy(); Y, X = np.mgrid[0:744, 0:512]; c[(Y < y) & (abs(X - x) < r)] = 0; c = Image.fromarray(c); o = Image.open(f'{H_}/w/mg/{h}_{n}.png'); c.alpha_composite(o); I.append(c)
A = Image.new('RGB', (420 * len(I), 744), (70, 70, 90)); [A.paste(i.crop((40, 0, 460, 744)), (k * 420, 0), i.crop((40, 0, 460, 744))) for k, i in enumerate(I)]; A.save(sys.argv[1]); print(A.size)
