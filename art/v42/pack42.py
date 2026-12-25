"""python pack42.py giants|sheet|ground : w/*.png → what the page carries (w/S0.webp, P0.webp, G0r|b|g.webp, cloud.webp, 0.json)
Roadside 72 pixels a metre; horizon sheet 3456 x 2496: six giants 1152 x 936, small ones 384 x 312, far row 2048 x 288, near row 2048 x 204"""
import sys, json, io, os, numpy as np; from PIL import Image; from clump42 import draw, H_
import orman
W_ = H_ + '/w/'; STUB = os.environ.get('STUB')   # while pictures are still being drawn: another one stands in
has = lambda n: os.path.exists(W_ + n + '.png')
load = lambda n: np.asarray(Image.open(W_ + (n if has(n) or not STUB else 'mc' if n[0] == 'm' and n[1] > '9' else 't1' if n[0] in 'tof' else 'm1') + '.png').convert('RGBA'))
def webp(A, f): b = io.BytesIO(); Image.fromarray(A).save(b, 'WEBP', lossless=True, quality=100, method=6, exact=False); open(W_ + f, 'wb').write(b.getvalue()); print(f, A.shape, len(b.getvalue()) // 1024, 'KB')
def sheet():
    S = {}
    for k, (fn, x0, x1, z0, z1, px, fl) in orman.P.items():
        if px != 72 or not (has(k) or STUB): continue
        A = load(k); m = A[..., 3] > 0; xs, ys = np.where(m.any(0))[0], np.where(m.any(1))[0]; a, b, c = xs[0], xs[-1] + 1, ys[0]; bot = A.shape[0] if fl else ys[-1] + 1; S[k] = (A[c:bot, a:b], -x0 * 72 - a)
    ks = sorted(S, key=lambda k: -S[k][0].shape[0]); W = 2048; x = y = row = 0; at = {}
    for k in ks:
        h, w = S[k][0].shape[:2]
        if x + w + 4 > W: x = 0; y += row + 4; row = 0
        at[k] = (x, y); x += w + 4; row = max(row, h)
    H = (y + row + 3) // 4 * 4; T = np.zeros((H, W, 4), 'uint8'); M = {}
    for k, (x, y) in at.items(): A, cx = S[k]; h, w = A.shape[:2]; T[y:y + h, x:x + w] = A; M[k] = [int(x), int(y), int(w), int(h), round(float(cx), 1)]
    webp(T, 'S0.webp'); M['_'] = [6]; json.dump([[W, H], M], open(W_ + '0.json', 'w')); Image.fromarray(T).save(W_ + 'S0.png')
def giants():
    T = np.zeros((2496, 3456, 4), 'uint8')
    for i, k in enumerate(('ma', 'mb', 'mc', 'md', 'me', 'mf')):
        T[i // 3 * 936:i // 3 * 936 + 936, i % 3 * 1152:i % 3 * 1152 + 1152] = load(k)
        s = W_ + k + '_s.png'
        if STUB and not has(k): continue
        if not os.path.exists(s) or os.path.getmtime(s) < os.path.getmtime(W_ + k + '.exr'): Image.fromarray(draw(k, line=False, down=3, mn=4)).save(s)
        T[1872 + i // 3 * 312:1872 + i // 3 * 312 + 312, 2048 + i % 3 * 384:2048 + i % 3 * 384 + 384] = np.asarray(Image.open(s))
    for k, y in (('far', 1872), ('near', 2184)):
        if STUB and not has(k): continue
        Z = draw(k, line=False, wrap=True, mn=6); up = np.maximum.accumulate(Z[..., 3] > 0, 0); hole = up & (Z[..., 3] == 0); c = Z[Z[..., 3] == 255][:, :3]; l = c.sum(1); Z[hole] = [*np.median(c[l <= np.percentile(l, 22)], 0), 255]; T[y:y + Z.shape[0], :2048] = Z[:, :2048]
    webp(T, 'P0.webp'); Image.fromarray(T).save(W_ + 'P0.png')
def ground():
    for n, o in (('yol', 'r'), ('kopru', 'b')):
        if STUB and not os.path.exists(W_ + n + '.exr'): webp(load('cim')[:300, :300], f'G0{o}.webp'); continue
        d_ = W_ + n + '.png'; t_ = os.path.getmtime
        if os.path.exists(d_) and t_(d_) > max(t_(W_ + n + '.exr'), t_('yolboya.py'), t_('clump42.py')): webp(np.asarray(Image.open(d_)), f'G0{o}.webp'); print(n, 'ready'); continue
        A = draw(n, line=False, wrap=True, mn=7, gain=.80); print(n, A.shape); yb = __import__('yolboya'); A = (yb.boya if n == 'yol' else yb.tahta)(A); A[A[..., 3] == 0] = (24, 20, 34, 255); A[..., 3] = 255; webp(np.asarray(Image.fromarray(A).resize((634, 1800), 0)), f'G0{o}.webp'); Image.fromarray(A).save(W_ + n + '.png')
    webp(load('cim'), 'G0g.webp'); webp(load('cloud'), 'cloud.webp')
if __name__ == '__main__': [globals()[n]() for n in sys.argv[1:]]
