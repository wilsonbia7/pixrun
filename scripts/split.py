#!/usr/bin/env python3
"""Page and its heavy cargo apart: every embedded model and picture (a base64 literal of 4000 characters or more) leaves the page for a
plain script in veri/, which the page loads before its own code. Nothing else changes, so the game is the same to the last pixel.

  split.py IN.html OUTDIR   → OUTDIR/index.html and OUTDIR/veri/<name>-<hash>.js (older ones of the same names are removed)

Plain scripts and not fetch(): they load the same way from the artifact, GitHub Pages, the APK's assets and a local file.
The hash is in the name: a new page never meets old models in a cache, and unchanged models are not downloaded again."""
import hashlib, os, re, shutil, sys
T188 = 'three-r188.min.js'   # the engine lies with the cargo from r188 on (vendor/three/r188)
GROUPS = ('model', 'yaratik', 'resim')   # still models, jointed bodies and heroes, pictures
LIT = re.compile(r"""(['"])((?:data:image/webp;base64,)?[A-Za-z0-9+/=]{4000,})\1""")
NAME = re.compile(r'(%s|diyar\d|sayfa)-[0-9a-f]{10}\.js' % '|'.join(GROUPS))


def split(s, out):
    a, b = s.index('\n<script>\n') + 1, s.rindex('</script>'); head, js, tail = s[:a], s[a:b], s[b:]
    d = os.path.join(out, 'veri'); os.makedirs(d, exist_ok=True); names, lands = [], {}
    a = js.find('\nconst LND50 = {')   # V50: every land is a file of its own, fetched when it is needed (v50yukle.js); the first one comes with the page
    if a >= 0:
        e = js.index('\nconst LND50F = null;', a)
        for n, q in re.findall(r'\n(\d): \[([^\]]+)\]', js[a:e]):
            t = "(window.PXL50 = window.PXL50 || {})[%s] = [%s];\nif (window.PXG50) PXG50(%s);\n" % (n, q, n); f = 'diyar%s-%s.js' % (n, hashlib.sha256(t.encode()).hexdigest()[:10]); lands[int(n)] = f; open(os.path.join(d, f), 'w', encoding='utf-8').write(t)
        assert len(lands) == 9; js = js[:a] + '\nconst LND50 = window.PXL50 || (window.PXL50 = {}), LND50F = {' + ', '.join("%d: 'veri/%s'" % q for q in sorted(lands.items())) + '};' + js[e + len('\nconst LND50F = null;'):]
    a = js.find('\nconst LAT50 = {')   # the big pictures of the inner pages follow by themselves
    if a >= 0:
        e = js.index('\n', a + 1); t = 'window.PXA50 = ' + js[a + len('\nconst LAT50 = '):e].rstrip().rstrip(';') + ';\nif (window.PXB50) PXB50();\n'; f = 'sayfa-%s.js' % hashlib.sha256(t.encode()).hexdigest()[:10]; lands[9] = f; open(os.path.join(d, f), 'w', encoding='utf-8').write(t); js = js[:a] + '\nconst LAT50 = null;' + js[e:].replace('\nconst LAT50F = null;', "\nconst LAT50F = 'veri/%s';" % f, 1)
    blb, blr, hz = js.index('\nconst BLB = ['), js.index('\nconst BLR = ['), js.index('\nconst HZB = '); h3 = js.find('\nconst HB3 = '); h3e = js.find('\n};', h3)
    D = {g: [] for g in GROUPS}

    def cut(m):
        p, t = m.start(), m.group(2)
        g = 'resim' if t.startswith(('data:', 'UklGR')) else 'model' if blb < p < blr else 'yaratik' if blr < p < hz + 40 or h3 < p < h3e or js.rfind('Object.assign(HB3', max(0, p - 4000000), p) >= 0 else None
        assert g, 'unknown cargo: ' + js[max(0, p - 60):p + 30]
        D[g].append(t); return 'PXV.%s[%d]' % (g, len(D[g]) - 1)
    js = LIT.sub(cut, js); assert all(D.values())
    # the page lets go of the texts once its constants have taken them
    end = '\n})();\n'; assert js.endswith(end); js = js[:-len(end)] + '\nwindow.PXV = null;' + end
    guard = 'if(!window.THREE){'; assert js.count(guard) == 1
    at = js.index('\n', js.index(guard)) + 1
    js = js[:at] + "if(!window.PXV||!%s){pixFail('OYUN DOSYALARI YÜKLENEMEDİ. İNTERNET BAĞLANTINI KONTROL EDİP SAYFAYI YENİLE.');return;}\n" % '||!'.join('PXV.' + g for g in GROUPS) + js[at:]
    for g in GROUPS:
        t = '(window.PXV = window.PXV || {}).%s = [\n%s\n];\n' % (g, ',\n'.join("'%s'" % x for x in D[g])); n = '%s-%s.js' % (g, hashlib.sha256(t.encode()).hexdigest()[:10]); names.append(n)
        open(os.path.join(d, n), 'w', encoding='utf-8').write(t)
    for f in os.listdir(d):
        if NAME.fullmatch(f) and f not in names and f not in lands.values(): os.remove(os.path.join(d, f))
    if 'veri/' + T188 in head: shutil.copyfile(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'vendor', 'three', 'r188', T188), os.path.join(d, T188))
    page = head + ''.join('<script src="veri/%s"></script>\n' % n for n in names + ([lands[0]] if lands else [])) + js + tail
    open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(page)
    return names, len(page.encode())


if __name__ == '__main__':
    n, k = split(open(sys.argv[1], encoding='utf-8').read(), sys.argv[2])
    print('split:', k, 'bytes page,', ', '.join('%s %d' % (x, os.path.getsize(os.path.join(sys.argv[2], 'veri', x))) for x in n))
