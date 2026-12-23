"""python3 art/v38/packhero.py → scripts/v38heroart.js: every w/sheet_<id>.webp there is, and which of its materials no outfit may recolour."""
import base64, io, json, os; from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); os.chdir(H)
IDS = 'kipcak hun alpkiz kam kaan bedevi ingiliz viking hashashi korsan cin agojie firavun alman mim can'.split()
KEEP = {'skin', 'eye', 'pupil', 'iris', 'hair', 'lip', 'liprd', 'kohl', 'lens', 'dial', 'gem', 'foam', 'jade', 'hoodin', 'mouth', 'lash', 'brow'}
B, K = {}, {}
for i in IDS:
    f = f'w/sheet_{i}.webp'
    if not os.path.exists(f): print('YOK', i); continue
    B[i] = base64.b64encode(open(f, 'rb').read()).decode(); n = json.load(open(f'w/h/{i}_ids.json')); K[i] = [k + 1 for k, m in enumerate(n) if m.split('.')[0] in KEEP]
codes = {}   # the sheet counts only the materials seen: the same count as in herosheet.py
import numpy as np
for i in B:
    I = np.asarray(Image.open(f'w/h/{i}_0_i.png').convert('RGBA')); q = np.rint(I[..., :3] / 63.75).astype(int); c = np.where(I[..., 3] > 127, q[..., 0] + q[..., 1] * 5 + q[..., 2] * 25, 0); k8 = np.where(I[..., 3] > 127, 1 + q[..., 0] + q[..., 1] * 8 + q[..., 2] * 64, 0); ks = np.unique(k8); m = {int(np.searchsorted(ks, a)): int(b) for a, b in {(int(a), int(b)) for a, b in zip(k8.ravel(), c.ravel())} if a}
    K[i] = sorted(a for a, b in m.items() if b in K[i])
open('../../scripts/v38heroart.js', 'w').write('/* ===== V38 · heroes as sheets of twelve wind frames, 4 across, made by art/v38/herofr.py, herosheet.py and packhero.py; HSHK: materials that keep their colour in every outfit ===== */\nconst HSHK = ' + json.dumps(K, separators=(',', ':')) + ";\nconst HSHB = {\n" + ',\n'.join(f"  {i}: '{b}'" for i, b in B.items()) + '\n};\n')
print(len(B), 'heroes', sum(map(len, B.values())) // 1024, 'KB', K)
