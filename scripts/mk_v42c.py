#!/usr/bin/env python3
"""V42: the engine moves from three.js r159 (jsdelivr) to r188, which lies with the page (vendor/three/r188). T188=0 leaves r159 in, for comparisons."""
import os
P = os.environ['PAGE']; t = open(P, encoding='utf-8').read(); a = '<script src="https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js"></script>'
if os.environ.get('T188', '1') != '0':
    assert t.count(a) == 1; t = t.replace(a, '<script src="veri/three-r188.min.js"></script>'); open(P, 'w', encoding='utf-8').write(t); print('three r188 ok')
