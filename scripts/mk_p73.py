# V21-C: animation and effects: weapon strikes, impact rings, hero flinch and afterimages, stun stars (scripts/v21c.js)
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

for a, b in [
    ("function arnShoot() {\n  arnShoot__v21();", "function arnShoot__v23() {\n  arnShoot__v21();"),
    ("function arnBoltTick(dt) {", "function arnBoltTick__v23(dt) {"),
    ("function arnHurt(n, what) {", "function arnHurt__v23(n, what) {"),
    ("function arnNear(h) {", "function arnNear__v23(h) {"),
    ("function arnEnd(hard) {\n  arnEnd__v22(hard);", "function arnEnd__v23(hard) {\n  arnEnd__v22(hard);"),
    ("function update(dt) {\n  const pre = ARN.on", "function update__v23(dt) {\n  const pre = ARN.on"),
    ("function poseRig(dt) { poseRig__can(dt);", "function poseRig__v23(dt) { poseRig__can(dt);"),
]: rep(a, b)
rep("/* v3 · obstacle fit:", open('scripts/v21c.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p73 ok')
