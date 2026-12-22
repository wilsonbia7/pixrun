"""Bakes the pixel letters of the interface: every glyph of every face as rows of bits -> scripts/v35font.js
faces (all SIL OFL, art/fonts/px): f7 = Fusion Pixel 10 (capitals 7 tall), f10/f14/f19 = Jersey 10/15/20 drawn on their own grids.
usage: python3 art/pxfont.py   (needs fonttools, brotli, pillow; the Fusion subset is made once with --subset <woff>)"""
import io, json, os, sys
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts', 'px')
CH = ''.join(chr(i) for i in range(33, 127)) + 'İıĞğŞşÇçÖöÜüÂâÎîÛû·×→↑↓↔←−–—…›‹▲▼▸◆★♥°±≈≤≥∞•’‘“”é'
if len(sys.argv) > 2 and sys.argv[1] == '--subset':
    from fontTools import subset
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = []; f = subset.load_font(sys.argv[2], o); s = subset.Subsetter(o); s.populate(text=CH + ' '); s.subset(f); subset.save_font(f, D + '/fusion-10-subset.woff2', o)
def load(files, size):
    out = []
    for f in files:
        t = TTFont(f); t.flavor = None; b = io.BytesIO(); t.save(b); b.seek(0); out.append((ImageFont.truetype(b, size, layout_engine=ImageFont.Layout.BASIC), set(t.getBestCmap())))
    return out
def glyph(F, ch):
    f = next((f for f, c in F if ord(ch) in c), None)
    if not f: return None
    im = Image.new('L', (80, 80), 0); d = ImageDraw.Draw(im); d.fontmode = '1'; d.text((20, 50), ch, font=f, fill=255, anchor='ls'); bb = im.getbbox(); adv = round(f.getlength(ch))
    if not bb: return [adv, 0, 0, []]
    x0, y0, x1, y1 = bb; return [adv, x0 - 20, 50 - y0, [''.join('1' if im.getpixel((x, y)) else '0' for x in range(x0, x1)) for y in range(y0, y1)]]   # advance, left, top above the baseline, rows
J = lambda n: [f'{D}/jersey-{n}-latin-400-normal.woff2', f'{D}/jersey-{n}-latin-ext-400-normal.woff2']
FACES = {'f7': ([D + '/fusion-10-subset.woff2'], 10), 'f10': (J(10), 1400 / 75), 'f14': (J(15), 27), 'f19': (J(20), 34)}
out = {}
for k, (files, size) in FACES.items():
    F = load(files, size); G = {}
    for ch in CH:
        g = glyph(F, ch)
        if g: G[ch] = g
    if k == 'f7':   # the four letters this face has no drawing for
        def dots(g, extra):   # extra: list of (x, y above baseline) in glyph space
            adv, l, t, r = g; pts = {(l + i, t - 1 - j) for j, q in enumerate(r) for i, c in enumerate(q) if c == '1'} | set(extra); xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; X, Y = min(xs), max(ys)
            return [adv, X, Y + 1, [''.join('1' if (x, y) in pts else '0' for x in range(X, max(xs) + 1)) for y in range(Y, min(ys) - 1, -1)]]
        i = G['i']; G['ı'] = [i[0], i[1], 5, i[3][-5:]]
        I = G['I']; w = len(I[3][0]); G['İ'] = dots(I, [(I[1] + w // 2, 8)])
        C, c = G['Ç'], G['ç']; ced = lambda q, b: [(q[1] + x, q[2] - 1 - y) for y, r in enumerate(q[3]) for x, v in enumerate(r) if v == '1' and q[2] - 1 - y < 0]
        G['Ş'] = dots(G['S'], ced(C, 0)); G['ş'] = dots(G['s'], ced(c, 0))
    cap = G['H'][2]; sp = round(F[0][0].getlength(' ')); miss = [c for c in CH if c not in G]; print(k, 'cap', cap, 'x', G['x'][2], 'space', sp, 'glyphs', len(G), 'missing', ''.join(miss), 'width/char', round(sum(G[c][0] for c in 'KAHRAMANçantasavaş') / 18, 2))
    enc = {}
    for ch, (adv, l, t, rows) in G.items():
        w = len(rows[0]) if rows else 0; bits = ''.join(rows); hx = '%x' % int('1' + bits, 2) if bits else ''; enc[ch] = [adv, l, t, w, hx]
    out[k] = {'cap': cap, 'sp': sp, 'g': enc}
p = os.path.join(os.path.dirname(D), '..', '..', 'scripts', 'v35font.js')
io.open(p, 'w', encoding='utf-8').write('/* made by art/pxfont.py: [advance, left, top above baseline, width, bits (hex, one guard bit)] */\nconst PXFD = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'); print(os.path.getsize(p), 'bytes')
