"""python3 art/v42/yazi42.py → w/PxT.woff2, w/PxB.woff2: the two pixel faces of the game on a grid twice as fine. Every letter is taken from its own face, its steps are rounded (Scale2x
with a rule for thin diagonals), so all words get finer without one line of the pages changing. Same units, widths and names."""
import base64, io, os, re, sys, numpy as np; from fontTools.ttLib import TTFont; from fontTools.pens.ttGlyphPen import TTGlyphPen; from fontTools.pens.recordingPen import DecomposingRecordingPen
H = os.path.dirname(os.path.abspath(__file__)); t = open(H + '/../../work/index.html', encoding='utf-8').read()
def mask(gs, n, u):   # which cells of the pixel grid a glyph covers: winding at the middle of each cell
    p = DecomposingRecordingPen(gs); gs[n].draw(p); C, c = [], []
    for op, a in p.value:
        if op == 'moveTo': c = [a[0]]
        elif op in ('lineTo', 'qCurveTo', 'curveTo'): c.append(a[-1])
        elif op in ('closePath', 'endPath') and c: C.append(c); c = []
    if not C: return None
    A = np.array([q for c in C for q in c]); x0, y0 = np.floor(A.min(0) / u + .01).astype(int); x1, y1 = np.ceil(A.max(0) / u - .01).astype(int); M = np.zeros((y1 - y0, x1 - x0), bool)
    for j in range(M.shape[0]):
        for i in range(M.shape[1]):
            X, Y = (x0 + i + .5) * u, (y0 + j + .5) * u; w = 0
            for c in C:
                for (ax, ay), (bx, by) in zip(c, c[1:] + c[:1]):
                    if (ay <= Y) != (by <= Y) and ax + (Y - ay) * (bx - ax) / (by - ay) > X: w += 1 if by > ay else -1
            M[j, i] = w != 0
    return M, x0, y0
def fine(M, cut=True):   # each cell becomes four; a corner is cut where two neighbours outside it agree, filled where a diagonal passes
    P = np.pad(M, 3).astype(int); h, w = P.shape; O = np.zeros((h * 2, w * 2), bool)
    for j in range(2, h - 2):
        for i in range(2, w - 2):
            for dj in (0, 1):
                for di in (0, 1):
                    sj, si = dj * 2 - 1, di * 2 - 1; a, b, d = P[j + sj, i], P[j, i + si], P[j + sj, i + si]; c = P[j, i]; oa, ob = P[j - sj, i], P[j, i - si]; v = c
                    if cut and c and not a and not b and not d and oa and ob: v = 0   # an outer corner is worn round
                    if not c and a and b and not oa and not ob and not (d and (P[j + 2 * sj, i + si] or P[j + sj, i + 2 * si]) and h > 0): v = 1   # an inner corner is filled
                    O[j * 2 + dj, i * 2 + di] = v
    return O[4:-4 or None, 4:-4 or None] if False else O
def polys(M):   # outlines of the cells: walk the edges, inside on the right
    E = {}
    for j, i in zip(*np.where(M)):
        for (dj, di), a, b in (((-1, 0), (i + 1, j), (i, j)), ((1, 0), (i, j + 1), (i + 1, j + 1)), ((0, -1), (i, j), (i, j + 1)), ((0, 1), (i + 1, j + 1), (i + 1, j))):
            y, x = j + dj, i + di
            if not (0 <= y < M.shape[0] and 0 <= x < M.shape[1] and M[y, x]): E.setdefault(a, []).append(b)
    R = []
    while E:
        s = next(iter(E)); c = [s]; p = s; d = None
        while True:
            L = E[p]; q = L[0]
            if len(L) > 1 and d: q = min(L, key=lambda q: (q[0] - p[0]) * d[1] - (q[1] - p[1]) * d[0])   # at a touching corner turn away, so two shapes stay two
            L.remove(q); (E.pop(p) if not L else None); d = (q[0] - p[0], q[1] - p[1]); p = q
            if p == s: break
            c.append(p)
        k = [c[i] for i in range(len(c)) if (c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]) != (c[(i + 1) % len(c)][0] - c[i][0], c[(i + 1) % len(c)][1] - c[i][1])]; R.append(k)
    return R
SHARP = {'u%04X' % ord(c) for c in 'VvWwYy▼▲◆♥✦★'}   # points stay points
def make(k, u):
    b = base64.b64decode(re.search(r"font-family:'%s';[^}]*?base64,([^)]*)\)" % k, t).group(1)); f = TTFont(io.BytesIO(b)); gs = f.getGlyphSet(); G = f['glyf']; new = {}; prev = {}; hv = u / 2
    for n in f.getGlyphOrder():
        r = mask(gs, n, u)
        if r is None: continue
        M, x0, y0 = r; F = fine(M, n not in SHARP); X0, Y0 = (x0 - 3) * 2, (y0 - 3) * 2; pen = TTGlyphPen(None)
        for c in polys(F): q = [(round((X0 + x) * hv), round((Y0 + y) * hv)) for x, y in c]; pen.moveTo(q[0]); [pen.lineTo(z) for z in q[1:]]; pen.closePath()
        new[n] = pen.glyph(); prev[n] = (F, X0, Y0)
    for n, g in new.items(): G[n] = g; a, _ = f['hmtx'][n]; g.recalcBounds(G); f['hmtx'][n] = (a, g.xMin)
    for q in ('fpgm', 'prep', 'cvt ', 'gasp'): f.__contains__(q) and f.__delitem__(q)
    f.flavor = 'woff2'; f.save(f'{H}/w/{k}.woff2'); print(k, len(new), os.path.getsize(f'{H}/w/{k}.woff2')); return f, prev
if __name__ == '__main__':
    from fontTools.ttLib import TTFont as T
    for k, d in (('PxT', 8), ('PxB', 0)):
        b = base64.b64decode(re.search(r"font-family:'%s';[^}]*?base64,([^)]*)\)" % k, t).group(1)); f = T(io.BytesIO(b)); upm = f['head'].unitsPerEm; u = upm / 8 if d else upm * 3 / 56; print(k, upm, u); make(k, u)
    from PIL import Image, ImageDraw, ImageFont
    I = Image.new('RGB', (1000, 620), (60, 44, 60)); D = ImageDraw.Draw(I); y = 10
    for k, sz in (('PxT', 32), ('PxT', 64), ('PxB', 56 / 3 * 4), ('PxB', 56 / 3 * 8)):
        for src in (0, 1):
            f = T(f'{H}/w/{k}.woff2') if src else T(io.BytesIO(base64.b64decode(re.search(r"font-family:'%s';[^}]*?base64,([^)]*)\)" % k, t).group(1)))); f.flavor = None; o = io.BytesIO(); f.save(o); o.seek(0); D.fontmode = '1'; D.text((10, y), 'PİXRUN KOŞ! ĞÜ&1280' if k == 'PxT' else 'Ağaçtan düşen Şimşek 48.250 %', (255, 230, 180), ImageFont.truetype(o, round(sz))); y += round(sz * 1.12)
    I.save(sys.argv[1] if len(sys.argv) > 1 else H + '/w/yazi.png')
