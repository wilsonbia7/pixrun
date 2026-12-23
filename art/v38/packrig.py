"""python3 art/v38/packrig.py → scripts/v38rigart.js: the bodies for the run (w/r/<id>.npz, _tex.npy): HB3 (deflated: numbers), HT3 (pictures)
Body: u16 corners, u16 faces; x y z u v as 16-bit steps from the corner before (low bytes, then high bytes, one row after another); normal in
two bytes (octahedron), two bones in one byte, share of the first one; faces as distance from the highest corner so far."""
import base64, io, json, os, sys, zlib, numpy as np; from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); IDS = 'kipcak hun alpkiz kam kaan bedevi ingiliz viking hashashi korsan cin agojie firavun alman mim can'.split(); B, T, M = {}, {}, {}
def order(I, n):   # faces next to each other stay next to each other
    at = [[] for _ in range(n)]
    for k, t in enumerate(I):
        for v in t: at[v].append(k)
    done = np.zeros(len(I), bool); out = []; q = []
    for s in range(len(I)):
        if done[s]: continue
        q = [s]; done[s] = True
        while q:
            k = q.pop(); out.append(k)
            for v in I[k]:
                for j in at[v]:
                    if not done[j]: done[j] = True; q.append(j)
    return I[out]
zz = lambda d: np.where(d < 0, -2 * d - 1, 2 * d).astype('int64') & 65535
for i in IDS:
    if not os.path.exists(f'w/r/{i}.npz'): print('YOK', i); continue
    z = np.load(f'w/r/{i}.npz'); V, N, U, I = z['v'], z['n'], z['uv'], order(z['ix'], len(z['v'])); g = np.stack([-V[:, 0], V[:, 2], V[:, 1]], 1); gn = np.stack([-N[:, 0], N[:, 2], N[:, 1]], 1); m = np.full(len(V), -1); c = 0
    for v in I.ravel():
        if m[v] < 0: m[v] = c; c += 1
    r = np.argsort(np.where(m < 0, 1 << 30, m))[:c]; I = m[I]; g, gn, U, b, w = g[r], gn[r], U[r], z['b'][r], z['w'][r]
    Q = np.concatenate([np.round((g + 1) * 4096), np.round(U * [1536, 1920])], 1).astype('int64'); D = zz(np.diff(Q, axis=0, prepend=0)).T.ravel()
    o = gn / np.abs(gn).sum(1, keepdims=True); xy = o[:, [0, 2]]; f = (1 - np.abs(xy[:, ::-1])) * np.where(xy >= 0, 1, -1); xy = np.where(o[:, 1:2] < 0, f, xy); nb = np.clip(np.round(xy * 127 + 128), 0, 255).astype('uint8')
    h, ix = 0, []
    for v in I.ravel(): ix.append(h - v); h = max(h, v + 1)
    ix = np.array(ix, 'uint16'); raw = np.array([c, len(I)], '<u2').tobytes() + (D & 255).astype('uint8').tobytes() + (D >> 8).astype('uint8').tobytes() + nb.T.tobytes() + (b[:, 0] * 16 + b[:, 1]).astype('uint8').tobytes() + np.round(w * 255).astype('uint8').tobytes() + (ix & 255).astype('uint8').tobytes() + (ix >> 8).astype('uint8').tobytes()
    co = zlib.compressobj(9, 8, -15); B[i] = base64.b64encode(len(raw).to_bytes(4, 'little') + co.compress(raw) + co.flush()).decode()
    A = np.load(f'w/r/{i}_tex.npy'); f = io.BytesIO(); Image.fromarray(A[..., :3]).save(f, 'webp', quality=int(os.environ.get('Q', 78)), method=6, alpha_quality=100); k = A[..., 3] > 254.5; kk = k.reshape(120, 4, 96, 4).mean((1, 3)) > .5; T[i] = base64.b64encode(f.getvalue()).decode()
    hem, zt, wz, hip = (float(z[k_]) for k_ in ('hem', 'zt', 'wz', 'hip')); mk = zlib.compressobj(9, 8, -15); mb = np.packbits(kk).tobytes(); mc = mk.compress(mb) + mk.flush()
    M[i] = [round(min(.58, (zt - hem) * .74), 3) if hem else 0, int(bool(z['cape'])), base64.b64encode(len(mb).to_bytes(4, 'little') + mc).decode()]; print(i, c, len(I), len(B[i]) // 1024, 'KB body', len(T[i]) // 1024, 'KB picture', M[i][:2], len(M[i][2]))
js = lambda d: '{\n' + ',\n'.join("  %s: '%s'" % kv for kv in d.items()) + '\n}'
open('../../scripts/v38rigart.js', 'w').write('/* ===== V38 · the heroes for the run and the fight: one skin each, made by art/v38/rig3d.py and packrig.py. ASSET SLOT: HB3[id] body, HT3[id] picture, HM3[id] = [skirt length, cape, colours no outfit changes] ===== */\nconst HB3 = ' + js(B) + ';\nconst HT3 = ' + js(T) + ';\nconst HM3 = ' + json.dumps(M) + ';\n')
print(len(B), 'heroes', sum(map(len, B.values())) // 1024, '+', sum(map(len, T.values())) // 1024, 'KB')
