import glob, numpy as np; from PIL import Image, ImageDraw, ImageFont; from fontTools.ttLib import TTFont; import io
D = __import__('os').path.dirname(__import__('os').path.abspath(__file__)) + '/font/'
SPEC = {'jersey-10': 75, 'jersey-15': 50, 'jersey-25': 30, 'jacquard-12': 60, 'jacquard-24': 30, 'press-start-2p': 125, 'jacquarda-bastarda-9': 80}
class Pix:   # a pixel face on its own grid: every unit one pixel
    def __init__(s, n, unit=None, wt='400'):
        s.f = []; 
        for sub in ('latin', 'latin-ext'):
            t = TTFont(glob.glob(f'{D}{n}/package/files/{n}-{sub}-{wt}-normal.woff2')[0]); t.flavor = None; b = io.BytesIO(); t.save(b); b.seek(0); s.f.append((t.getBestCmap(), b.getvalue(), t['head'].unitsPerEm, t['hmtx'], t.getGlyphOrder()))
        s.u = unit or SPEC[n]; s.k = 8; s.ft = [ImageFont.truetype(io.BytesIO(b), s.k * upm / s.u) for _, b, upm, _, _ in s.f]
    def ch(s, c):
        i = 0 if ord(c) in s.f[0][0] else 1; cm, _, _, hm, _ = s.f[i]; adv = round(hm[cm[ord(c)]][0] / s.u) if ord(c) in cm else 3; W, H = (adv + 12) * s.k, 72 * s.k; im = Image.new('L', (W, H)); ImageDraw.Draw(im).text((6 * s.k, 48 * s.k), c, font=s.ft[i], fill=255, anchor='ls'); A = np.asarray(im)[s.k // 2::s.k, s.k // 2::s.k] > 127; return adv, A
    def mask(s, t, sp=0):   # → mask with the baseline at row 48
        P = []; x = 6
        for c in t: a, A = s.ch(c); P.append((x, A)); x += a + sp
        M = np.zeros((72, x + 12), bool)
        for x, A in P: M[:, x - 6:x - 6 + A.shape[1]] |= A
        return M
def put(A, M, x, y, top, bot=None, edge=(24, 12, 26), sh=2, an='m', hi=None, k=1, bev=0):   # letters with a shade from top to bottom, a dark line and a drop
    ys = np.where(M.any(1))[0]; xs = np.where(M.any(0))[0]; w = (xs[-1] - xs[0] + 1); M = M[:, xs[0]:xs[-1] + 1]; M = np.pad(M, 3)
    if k > 1: M = np.kron(M, np.ones((k, k), bool))
    y0, y1 = (ys[0] + 3) * k, (ys[-1] + 4) * k; ox = round(x - {'l': 3 * k, 'm': M.shape[1] / 2, 'r': M.shape[1] - 3 * k}[an]); oy = y - (48 + 3) * k; h, w_ = A.shape[:2]; bot = bot or top
    E = M.copy()
    for a in (-1, 0, 1):
        for b in (-1, 0, 1): E |= np.roll(np.roll(M, a, 0), b, 1)
    for j in range(1, sh + 1): E |= np.roll(E, 1, 0)
    J, I = np.where(E); q = (J + oy >= 0) & (J + oy < h) & (I + ox >= 0) & (I + ox < w_); A[J[q] + oy, I[q] + ox] = edge
    J, I = np.where(M); q = (J + oy >= 0) & (J + oy < h) & (I + ox >= 0) & (I + ox < w_); J, I = J[q], I[q]; t = np.clip((J - y0) / max(1, y1 - y0 - 1), 0, 1); t = np.round(t * 5) / 5; A[J + oy, I + ox] = np.array(top) * (1 - t[:, None]) + np.array(bot) * t[:, None]
    if bev:   # cut like metal: light on the upper left edges, shade on the lower right
        for (dy, dx), c, q_ in (((0, -1), (255, 246, 214), .5), ((-1, 0), (120, 44, 30), .55), ((0, 1), (150, 62, 34), .45)):
            for n_ in range(1, bev + 1):
                m_ = M & ~np.roll(np.roll(M, dy * n_, 0), -dx * n_, 1); J, I = np.where(m_); r_ = (J + oy >= 0) & (J + oy < h) & (I + ox >= 0) & (I + ox < w_); J, I = J[r_] + oy, I[r_] + ox; A[J, I] = A[J, I] * (1 - q_ / bev) + np.array(c) * q_ / bev
    if hi is not None: u = M & ~np.roll(M, 1, 0); J, I = np.where(u); q = (J + oy >= 0) & (J + oy < h) & (I + ox >= 0) & (I + ox < w_); A[J[q] + oy, I[q] + ox] = hi
if __name__ == '__main__':
    A = np.zeros((420, 300, 3)); A[:] = (60, 44, 80); y = 30
    for n, u in (('jersey-10', None), ('jersey-15', None), ('jersey-25', None), ('jacquard-12', None), ('jacquard-24', None), ('pixelify-sans', 77), ('pixelify-sans', 100)): put(A, Pix(n, u).mask('PİXRUN KOŞ! Şığ 48.250'), 8, y, (255, 230, 150), (220, 140, 60), an='l'); y += 48
    Image.fromarray(A.astype('uint8')).resize((1200, 1680), 0).save('w/font.png')
