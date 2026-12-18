# V21-A: the arena's rhythm, close calls and weaknesses (scripts/v21a.js)
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

for a, b in [
    ("function arnLaunch(k) {", "function arnLaunch__v21(k) {"),
    ("function arnShoot() {", "function arnShoot__v21() {"),
    ("function arnStart(who) {", "function arnStart__v21(who) {"),
    ("function arnEnd(hard) {", "function arnEnd__v21(hard) {"),
    ("function arnHud() {", "function arnHud__v21() {"),
    ("function update(dt) {", "function update__v21(dt) {"),
    ("(how === 'rock' ? 'KAYA GÖZÜNE! SERSEMLEDİ' : ARN_DEF[ARN.kind].hit)", "arnHitTxt(how)"),
]: rep(a, b)
rep("/* v3 · obstacle fit:", open('scripts/v21a.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p71 ok')
