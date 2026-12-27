"""python pak50.py [ids] → w/hb_<id>.txt (body), w/ht_<id>.webp (picture 1536 x 1920), w/hm_<id>.json. Packing as in ../v38/packrig.py, a finer step for the picture's places (6144 x 7680)."""
import os, sys, io, json, re, base64, zlib, numpy as np; from PIL import Image; from scipy import ndimage as nd
H_ = os.path.dirname(os.path.abspath(__file__)); os.chdir(H_); IDS = sys.argv[1:] or ['kipcak']
def paint(A):   # light as baked, a little richer; darks lean to violet, lights to cream; fine edges stay
    P = A / 255.; m = P.sum(-1) > .02; j = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); P = P[j[0], j[1]]
    l = (P @ [.3, .59, .11])[..., None]; P = np.clip(l + (P - l) * 1.16, 0, 1) ** .80; l = (P @ [.3, .59, .11])[..., None]; d = np.clip(1 - l / .34, 0, 1); h = np.clip((l - .66) / .34, 0, 1)
    P = P * (1 - d * [.12, .18, .0]) + d * [.030, .014, .055]; P = P * (1 - h * [.0, .015, .07]); P = P + .55 * (P - nd.gaussian_filter(P, (1.2, 1.2, 0))); return (np.clip(P, 0, 1) * 255 + .5).astype('uint8')
src = open('../v38/packrig.py').read().split('\njs = lambda')[0]; src = re.sub(r"IDS = '[^']*'\.split\(\)", 'IDS = ' + repr(IDS), src.replace('os.chdir(os.path.dirname(os.path.abspath(__file__)))', 'pass'))
def R(a, b):
    global src; assert a in src, a; src = src.replace(a, b)
R("[1536, 1920]", "[6144, 7680]"); R("reshape(120, 4, 96, 4)", "reshape(120, k.shape[0] // 120, 96, k.shape[1] // 96)"); R("Image.fromarray(A[..., :3]).save(f, 'webp', quality=int(os.environ.get('Q', 78)), method=6, alpha_quality=100)", "Image.fromarray(PAINT(A[..., :3].astype(float))).save(f, 'webp', quality=int(os.environ.get('Q', 86)), method=6)")
g = {'__file__': __file__, 'PAINT': paint}; exec(compile(src, 'packrig', 'exec'), g)
for i in g['B']: open(f'w/hb_{i}.txt', 'w').write(g['B'][i]); open(f'w/ht_{i}.webp', 'wb').write(base64.b64decode(g['T'][i])); json.dump(g['M'][i], open(f'w/hm_{i}.json', 'w'))
