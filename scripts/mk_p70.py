# V20-A · ARENA (v20a.js): at the end of a chase the boss blocks the road, the run stops, a ring of stones rises; lane / jump / slide
# attacks, a tired boss whose weak point is tapped, three stages, then the slicing duel. Tepegöz first (ARN_DEF).
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)

for a, b in [
    ("function tgUpdate__v6(dt) {", "function tgUpdate__v20o(dt) {"),
    ("function finOpen(who) {", "function finOpen__v20a(who) {"),
    ("function bdStart(who) {", "function bdStart__v20a(who) {"),
    ("function dashMul() {", "function dashMul__v20a() {"),
    ("function tap(x, y) {", "function tap__v20a(x, y) {"),
    ("function update(dt) {", "function update__v20a(dt) {"),
    ("function drawHUD() {", "function drawHUD__v20a() {"),
    ("function resetRun() {", "function resetRun__v20a() {"),
    ("function runPose(a, sf) {", "function runPose__v20a(a, sf) {"),
    ("function petView(dt) {", "function petView__v20a(dt) {"),
    ("function tryDash() {", "function tryDash__v20a() {"),
    ("function doRevive() {", "function doRevive__v20a() {"),
]: rep(a, b)
rep("/* v3 · obstacle fit:", open('scripts/v20a.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p70 ok')
