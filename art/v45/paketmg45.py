"""V45 · the outfits for the painted heroes: w/mg/*.png → w/mg45.json {hero: {p: [head x, brow y, half width], kis|kul|toren: webp}}"""
import os, io, json, glob, base64, numpy as np; from PIL import Image; from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__)) + '/w/'; D = {}; n = 0
for f in sorted(glob.glob(H + 'mg/*.json')):
    h = os.path.basename(f)[:-5]; D[h] = {'p': json.load(open(f))}
    for k in ('kis', 'kul', 'toren'):
        im = Image.open(f'{H}mg/{h}_{k}.png').convert('RGBA'); a = im.getchannel('A').point(lambda v: 255 if v > 127 else 0); L, c = nd.label(np.asarray(a) > 0, np.ones((3, 3))); z = np.bincount(L.ravel()); z[0] = 0; a = Image.fromarray(((z[L] >= 420) * 255).astype('uint8'));   # crumbs that peep through a robe go
        q = im.convert('RGB').quantize(63, dither=0).convert('RGBA'); q.putalpha(a); bg = Image.new('RGBA', im.size); bg.paste(q, (0, 0), a); b = io.BytesIO(); bg.save(b, 'WEBP', lossless=True, method=6); n += len(b.getvalue()); D[h][k] = base64.b64encode(b.getvalue()).decode()
json.dump(D, open(H + 'mg45.json', 'w')); print(len(D), 'heroes', n // 1024, 'KB')
