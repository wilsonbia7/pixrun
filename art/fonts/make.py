#!/usr/bin/env python3
# Subsets of the two typefaces (SIL OFL). Usage: make.py <folder with the unpacked @fontsource packages>. Needs fonttools + brotli.
import sys, os, subprocess, tempfile
from fontTools.ttLib import TTFont
F, H = sys.argv[1], os.path.dirname(os.path.abspath(__file__))
U = "U+0020-007E,U+00A0,U+00B7,U+00D7,U+00C7,U+00E7,U+00D6,U+00F6,U+00DC,U+00FC,U+00C2,U+00E2,U+00CE,U+00EE,U+0131,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2026,U+2191,U+2193,U+2190,U+2192"
X = "U+011E,U+011F,U+0130,U+015E,U+015F"
for fam, w, out in (('barlow-condensed', 600, 'body'), ('alegreya-sc', 800, 'title')):
    for r, u in (('latin', U), ('latin-ext', X)):
        f = TTFont(f'{F}/{fam}/files/{fam}-{r}-{w}-normal.woff2'); f.flavor = None
        if 'GSUB' in f:   # lining figures as the default digits
            G = f['GSUB'].table
            for rec in G.FeatureList.FeatureRecord:
                if rec.FeatureTag != 'lnum': continue
                for li in rec.Feature.LookupListIndex:
                    for st in G.LookupList.Lookup[li].SubTable:
                        st = getattr(st, 'ExtSubTable', st); m = getattr(st, 'mapping', {})
                        for t in f['cmap'].tables:
                            for c, g in list(t.cmap.items()):
                                if 0x30 <= c <= 0x39 and g in m: t.cmap[c] = m[g]
        t = tempfile.mktemp('.ttf'); f.save(t); d = f'{H}/{out}-{r}.woff2'
        subprocess.check_call([sys.executable, '-m', 'fontTools.subset', t, '--unicodes=' + u, '--flavor=woff2', '--layout-features=kern', '--output-file=' + d]); os.remove(t); print(d, os.path.getsize(d))
