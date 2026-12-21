# V31-3: the bosses stand bigger in the arena; Evren rears up and coils on the sand instead of hiding under it
p = 'work/index.html'
s = open(p).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (old[:80], s.count(old))
    s = s.replace(old, new)
a = s.index('function arnPoseEV(R, P, x, z, intro) {')
b = s.index('function arnPoseCR(dt) {')
s = s[:a] + '''const EVR_AS = 1.22;   // arena size
function arnPoseEV(R, P, x, z, intro) {
  const t = time;
  const H = [x, 3.9 + 0.3 * Math.sin(t * 2) - 1.9 * P.kneel + 1.0 * P.wind - 0.7 * P.rel - 0.8 * P.stg - 6 * intro, z + 0.8 - 1.2 * P.wind + 1.8 * P.rel - 1.2 * P.stg];
  if (P.g && P.grabK > 0) { H[0] = lerp(H[0], P.g.mx, P.grabK * 0.85); H[1] = lerp(H[1], 1.0, P.grabK); H[2] = lerp(H[2], -1.0, P.grabK); }
  if (P.roar) { H[1] += 1.2 * P.roar; H[0] += Math.sin(t * 20) * 0.15 * P.roar; }
  const zc = z - 2.8, pts = [], sway = 0.35 * Math.sin(t * 1.4);
  crBez(H, [x + sway, H[1] + 0.5, H[2] - 2.6], [x - 0.6 - sway, 2.2 - 1.2 * P.kneel, zc + 0.2], 8, pts);
  crBez(pts[pts.length - 1].slice(), [x - 1.0, 0.9, zc], [x + 2.6, 0.75 - 6 * intro, zc], 6, pts);
  for (let i = 1; i <= 30; i++) {   // one wide coil, then a narrower one behind it; the tail lifts and flicks
    const an = i * 0.34, r = an < PI * 2 ? 2.6 : 2.6 - (an - PI * 2) * 0.3;
    pts.push([x + r * Math.cos(an), 0.7 + 0.35 * Math.max(0, Math.sin(t * 2.1 - i * 0.5)) + Math.max(0, i - 24) * 0.4 - 6 * intro, zc - r * Math.sin(an) * 0.75]);
  }
  R.root.position.set(0, 0, 0); R.root.rotation.set(0, 0, 0);
  R.head.scale.setScalar(EVR_HS * EVR_AS); for (const sg of R.segs) sg.scale.setScalar(EVR_AS); R.tail.scale.setScalar(EVR_AS);
  chainAlong([R.head, ...R.segs, R.tail], pts, EVR_D);
  R.head.lookAt(_cv.set(lerp(H[0], PL.x, 0.4) + 0.5 * Math.sin(t * 1.1), H[1] - 1.6 + 2.0 * P.wind + 2.5 * P.roar - 1.5 * P.rel, H[2] + 5));
  R.head.rotateZ(0.06 * Math.sin(t * 1.7) + (P.hit ? Math.sin(t * 50) * 0.1 : 0));
  R.jaw.rotation.x = 0.75 * Math.max(P.wind, P.roar, P.hit, P.grabUp, P.open * 0.35, 0.12 + 0.08 * Math.sin(t * 2.6));
}
// put Evren back to its road size when the fight ends
const arnPoseTGB96 = arnPoseTG; arnPoseTG = (dt) => { arnPoseTGB96(dt); if (TG.obj) { if (ARN.tsc == null) ARN.tsc = TG.obj.scale.x; TG.obj.scale.setScalar(ARN.tsc * 1.08); } };
function arnEnd__v96(hard) { if (ARN.tsc != null && TG.obj) TG.obj.scale.setScalar(ARN.tsc); ARN.tsc = null; if (ARN.kind === 'evren' && CR.R && CR.R.head && CR.R.segs) { CR.R.head.scale.setScalar(EVR_HS); for (const sg of CR.R.segs) sg.scale.setScalar(1); CR.R.tail.scale.setScalar(1); } arnEndB96(hard); }
const arnEndB96 = arnEnd; arnEnd = arnEnd__v96;
for (const [k, v] of [['tg', 1.22], ['albasti', 1.3], ['karakus', 1.15], ['yelbegen', 1.18], ['atesdevi', 1.15], ['elci', 1.25], ['buzcan', 1.2], ['kumcin', 1.2], ['kokboz', 1.15]]) if (ARN_DEF[k] && !ARN_DEF[k].sc) ARN_DEF[k].sc = v;
''' + s[b:]
# the ring keeps the body it bends around rigid: it must know where the boss really stands.
# Evren is laid out in world points (its root stays at 0,0,0) and Tepegöz moves TG.obj, so asking R.root collapsed them to a line
rep('function rgBoss() { const R = ARN.on ? arnRig() : null; const p = R && R.root ? R.root.position : null; return p ? { x: p.x, z: p.z } : { x: ARN.bx, z: arnBz() }; }',
    "function rgBoss() { const o = ARN.on && ARN.kind !== 'evren' ? arnRoot() : null; return o ? { x: o.position.x, z: o.position.z } : { x: ARN.bx, z: arnBz() }; }")
open(p, 'w').write(s)
print('mk_p96 ok')

# a soft fill from the camera's side so a boss with the sun behind it still shows its face; gentle on the road
s = open(p).read()
rep('const EVR_AS = 1.22;', '''const FILL = new THREE.DirectionalLight(0xc8d8ff, 0.16); FILL.position.set(-3, 7, 10); scene.add(FILL);
const renderFrameB96 = renderFrame; renderFrame = () => { FILL.intensity = ARN.on ? 0.7 : 0.16; renderFrameB96(); };
const EVR_AS = 1.38;''')
open(p, 'w').write(s)
print('mk_p96 fill ok')

# the Fire Giant has legs now: in the arena he stands on the floor, the lava puddle at his feet
s = open(p).read()
rep("function arnEnd__v96(hard) { ", "const arnPoseCRB96 = arnPoseCR; arnPoseCR = (dt) => { if (ARN.kind === 'atesdevi') { ARN_DEF.atesdevi.y = 0; if (CR.R && CR.R.pool) CR.R.pool.position.y = 0.06; } arnPoseCRB96(dt); };\nfunction arnEnd__v96(hard) { if (CR.R && CR.R.pool) CR.R.pool.position.y = 1.25; ")
open(p, 'w').write(s)
print('mk_p96 adv ok')

# Karakuş leans toward the camera so the faces of its wings show, not their edges
s = open(p).read()
rep("function arnEnd__v96(hard) { ", "const arnPoseCRB96k = arnPoseCR; arnPoseCR = (dt) => { arnPoseCRB96k(dt); const R = CR.R; if (ARN.kind === 'karakus' && R && R.body) { R.body.rotation.x = 0.42; R.head.rotation.x -= 0.36; } };\nfunction arnEnd__v96(hard) { if (ARN.kind === 'karakus' && CR.R && CR.R.body) CR.R.body.rotation.x = 0; ")
open(p, 'w').write(s)
print('mk_p96 kk ok')
