# V21-B: the ten other bosses in the arena, each with its own attack, skin and pose (scripts/v21b.js)
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

for a, b in [
    ("function arnWaveObj() {", "function arnWaveObj__v22() {"),
    ("function arnLogObj() {", "function arnLogObj__v22() {"),
    ("function arnRockObj() {", "function arnRockObj__v20() {"),
    ("function arnHide(h) {", "function arnHide__v20(h) {"),
    ("function arnWeak() {", "function arnWeak__v20() {"),
    ("function arnPlan(k) {", "function arnPlan__v22(k) {"),
    ("function arnHazTick(dt) {", "function arnHazTick__v22(dt) {"),
    ("function arnTap(x, y) {", "function arnTap__v22(x, y) {"),
    ("function arnHand() {", "function arnHand__v22() {"),
    ("function arnEnd(hard) {", "function arnEnd__v22(hard) {"),
    ("function arnNearCheck(pre, taken0) {", "function arnNearCheck__v21(pre, taken0) {"),
    ("function crUpdate__v8d(dt) {", "function crUpdate__v22(dt) {"),
]: rep(a, b)
rep("/* v3 · obstacle fit:", open('scripts/v21b.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p72 ok')
