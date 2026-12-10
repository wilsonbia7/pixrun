# Apply exact, unique string replacements to a file. Usage: python3 patch.py <file> <patchfile.json>
# patchfile: [[old, new], ...]; every old must occur exactly once at the time it is applied.
import json, sys
f, pf = sys.argv[1], sys.argv[2]
s = open(f, encoding='utf-8').read()
for i, (old, new) in enumerate(json.load(open(pf, encoding='utf-8'))):
    n = s.count(old)
    if n != 1:
        sys.exit('patch %d: expected 1 occurrence, found %d: %r' % (i, n, old[:120]))
    s = s.replace(old, new)
open(f, 'w', encoding='utf-8').write(s)
print('ok', len(s))
