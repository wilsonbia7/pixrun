# v7-B · fifteen characters: refined shared body (fists, flat knee cops, layered shoulder lames, faces with ears, lids, nostrils,
# hair and beard styles), the Kipchak's sculpted mask, and eleven new warriors (v7b.js)
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function heroDetail(R) {", "function heroDetail__v7(R) {")
rep("function faceParts(m, o) {", "function faceParts__v6(m, o) {")
rep("function buildHero(ci) {", "function buildHero__v7(ci) {")
rep("function robeRepaint() {", "function robeRepaint__v7() {")
rep("/* v3 · obstacle fit:", open('scripts/v7b.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p29 ok')
