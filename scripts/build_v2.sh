#!/bin/bash
# full v2 build: base + slime era patches + nebula + pixel pipeline + wanderer, then a debug build
set -e
cd "$(dirname "$0")/.."
cp work/index.pre_p6.html work/index.html
python3 scripts/mk_p6.py > /dev/null
python3 scripts/mk_p7.py | tail -1
python3 scripts/mk_p8.py
python3 scripts/mk_p9.py
for f in scripts/mk_p1[0-9].py scripts/mk_p2[0-9].py scripts/mk_p3[0-9].py scripts/mk_p4[0-9].py scripts/mk_p5[0-9].py scripts/mk_p6[0-9].py scripts/mk_p7[0-9].py scripts/mk_p8[0-9].py scripts/mk_p9[0-9].py scripts/mk_p1[0-9][0-9].py; do [ -f "$f" ] && python3 "$f"; done   # a pattern with no match stays literal and is skipped
node scripts/syntax.js work/index.html
node scripts/strip.js work/index.html   # functions no version calls any more
# work/index.html stays whole; scripts/split.py makes the page that ships (release: python3 scripts/split.py work/index.html .)
python3 scripts/build_test.py work/index.html build/${1:-v2} --debug | tail -1
