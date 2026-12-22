"""python art/heroes.py → art/out/heroes.bin
The heroes keep their own shapes and any outfit's colours; Blender measures how light falls on them: ambient occlusion of the whole
body standing at rest, creases and worn edges, cloth and leather grain. The result is one brightness per point (scripts/v34hero.js lays
it over the colours). Input: node art/herox.js <build made with NOHZB=1> art/rig (not kept in git)."""
import sys, os, json, time, math, zlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.environ.get('RIGSRC', HERE + '/rig')
RAYS, REACH, LOW = 36, 0.42, 0.34


def one(h):
    import numpy as np
    from rig import nbr, blur, cavity, fbm, Geo, comps
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    F = np.memmap(SRC + '/heroes.bin', '<f4', 'r')[h['off']:]; get = lambda r, k: np.array(F[r[k][0]:r[k][0] + r[k][1]], float); PI = math.pi; t0 = time.time(); out = []; G = {}
    for r in h['parts']: r['v'] = get(r, 'V').reshape(-1, 3); r['t'] = get(r, 'T').astype(int).reshape(-1, 3); r['c'] = get(r, 'C').reshape(-1, 3); r['s'] = get(r, 'S'); q_ = comps(len(r['v']), r['t']); k_ = get(r, 'W'); r['k'] = np.array([k_[q_ == i].std() > 0.03 for i in range(q_.max() + 1)])[q_].astype(float); M = np.array(r['mw']).reshape(4, 4).T; r['w'] = r['v'] @ M[:3, :3].T + M[:3, 3]; r['f'] = np.linalg.det(M[:3, :3]) < 0; G.setdefault(r['grp'], []).append(r)
    q = (np.arange(RAYS) + 0.5) / RAYS; w = (np.arange(RAYS) * 0.618034) % 1; ct, st = np.sqrt(1 - q), np.sqrt(q); H = np.stack([np.cos(2 * PI * w) * st, np.sin(2 * PI * w) * st, ct], 1)
    for g, L in G.items():
        A = np.vstack([r['w'] for r in L]); o = np.cumsum([0] + [len(r['w']) for r in L[:-1]]); T = np.vstack([r['t'] + k for r, k in zip(L, o)]); ok = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2]); tree = BVHTree.FromPolygons([tuple(v) for v in A], [tuple(int(i) for i in t) for t in T[ok]]); hu = float(np.ptp(A[:, 1])); y0 = A[:, 1].min(); R = REACH * (1 if g == 'body' else 0.5)
        for r in L:
            W, t = r['w'], r['t']; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; N = np.zeros_like(W); fn = np.cross(W[t[:, 1]] - W[t[:, 0]], W[t[:, 2]] - W[t[:, 0]]) * (-1 if r['f'] else 1)
            for k in range(3): np.add.at(N, t[:, k], fn)
            N /= np.maximum(1e-12, np.linalg.norm(N, axis=1, keepdims=True)); a = np.ones(len(W))
            for i in range(len(W)):
                n = N[i]; e = np.array([0, 0, 1.0]) if abs(n[2]) < 0.9 else np.array([1.0, 0, 0]); x = np.cross(e, n); x /= max(1e-9, np.linalg.norm(x)); y = np.cross(n, x); D = H[:, :1] * x + H[:, 1:2] * y + H[:, 2:] * n; b = Vector(W[i] + n * 0.004); s = 0.0
                for d in D:
                    z = tree.ray_cast(b, Vector(d), R)[3]
                    if z is not None: s += 1 - 0.8 * z / R
                a[i] = 1 - s / RAYS
            I, J = nbr(t, len(W)); a = blur(a, I, J, len(W), 2); cv = np.clip(blur(cavity(W, t, N), I, J, len(W), 1) / 0.22, -1, 1); met = np.clip((r['s'] - 0.35) / 0.3, 0, 1); P = r['v']
            cv = cv * (1 - 0.8 * r['k']); grain = 1 + (1 - 0.8 * r['k']) * (0.13 * (fbm(P, 26, 3) - 0.5) + 0.16 * (fbm(P * [1, 0.45, 1], 7, 5) - 0.5)) * (1 - 0.5 * met)
            f = np.clip(LOW + (1.13 - LOW) * a ** 0.95, 0, 1.06) * (1 + 0.42 * np.minimum(cv, 0) + (0.12 + 0.34 * met) * np.maximum(cv, 0)) * grain * (0.93 + 0.1 * np.clip((W[:, 1] - y0) / max(1e-6, hu), 0, 1) + 0.03 * N[:, 1])
            z = np.clip(np.round(f * 48), 10, 66).astype(np.int64); d = np.diff(np.r_[0, z]); out.append((h['id'] + ':' + r['sig'], np.where(d >= 0, d * 2, -d * 2 - 1).astype(np.uint8).tobytes(), f"{r['grp']}:{len(W)}:{a.mean():.2f}"))
    print(h['id'], len(out), 'parts', f'{time.time() - t0:.0f} s', flush=True); return out


if __name__ == '__main__':
    H = json.load(open(SRC + '/heroes.json')); only = sys.argv[1:]; H = [h for h in H if not only or h['id'] in only]; H.sort(key=lambda h: -sum(r['V'][1] for r in h['parts']))
    with Pool(4) as p: res = p.map(one, H, 1)
    seen, head, body = set(), [], []
    for r in res:
        for sig, b, _ in r:
            if sig in seen: continue
            seen.add(sig); head.append([sig, len(b)]); body.append(b)
    h = json.dumps(head, separators=(',', ':')).encode(); raw = len(h).to_bytes(4, 'little') + h + b''.join(body); co = zlib.compressobj(9, zlib.DEFLATED, -15, 9); z = co.compress(raw) + co.flush()
    open(HERE + '/out/heroes.bin', 'wb').write(len(raw).to_bytes(4, 'little') + z); print(len(head), 'parts', len(raw) // 1024, '→', len(z) // 1024, 'KB')
