"""V36-A: a calm picture and a lighter frame (v36cam.js)."""
import io, sys, re
P = 'work/index.html'; s = io.open(P, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    if s.count(a) != n: print('mk_p127: %d x %r' % (s.count(a), a[:90])); sys.exit(1)
    s = s.replace(a, b)
# the menu's camera: at its goal the blend went one step back and one forward, for ever; and the slow sway made every edge crawl over the grid
rep('  menuK = mt > menuK ? Math.min(1, menuK + dt * 1.6) : Math.max(0, menuK - dt * 1.3);', '  if (mt > menuK) menuK = Math.min(1, menuK + dt * 1.6); else if (mt < menuK) menuK = Math.max(0, menuK - dt * 1.3);')
rep('const sw = Math.sin(time * 0.25) * 0.4;', 'const sw = 0.12;', 2)
# no hop of the whole view on every footfall
rep('V30.bump = 1; V30.stepN = STEP.n;', 'V30.bump = 0; V30.stepN = STEP.n;')
# the step of the grid: never so big that the pages get narrower than 318 units (an iPhone's 1170 dots gave 292, now 390)
rep('  SCALE = Math.max(1, Math.round(devW / 330));', '  SCALE = Math.max(1, Math.round(devW / 330)); if (SCALE > 1 && devW / SCALE < 318) SCALE--;')
# shakes: one sway instead of random jumps
rep("  if (shake > 0.15) { shakeX = rnd(-shake, shake); shakeY = rnd(-shake, shake); shake *= Math.pow(0.002, dt); }\n  else { shake = 0; shakeX = 0; shakeY = 0; }", '  shakeStep(dt);')
rep('  if (shake > 0.15) { shakeX = rnd(-shake, shake); shakeY = rnd(-shake, shake); shake *= Math.pow(0.002, dt); } else shake = shakeX = shakeY = 0;', '  shakeStep(dt);')
# the lens: kicks and boosts open it a little, not a lurch
rep('(DASH.t > 0 ? 14 : BOOST.t > 0 ? 7 : 0) + camKick * 8 - TUN.k * 7; if (Math.abs(camera.fov - fv) > 0.05) { camera.fov = lerp(camera.fov, fv, damp(5, dt));', '(DASH.t > 0 ? 7 : BOOST.t > 0 ? 4 : 0) + camKick * 2.5 - TUN.k * 7; if (Math.abs(camera.fov - fv) > 0.05) { camera.fov = lerp(camera.fov, fv, damp(4, dt));')
rep('ry = C.y + camLift + camKick * 0.8, rz = C.z;', 'ry = C.y + camLift + camKick * 0.25, rz = C.z;')
rep('ly = C.ly + camLift * 0.8 + camKick * 0.5, lz = C.lz;', 'ly = C.ly + camLift * 0.8 + camKick * 0.15, lz = C.lz;')
# the view follows a leap by half of what it did, and slower back down
rep("Math.max(PL.ground, PL.y * 0.7) * 0.78) + rideLift(), damp(PL.ground > camLift ? 5 : 3.5, dt));", "Math.max(PL.ground, PL.y * 0.42) * 0.78) + rideLift(), damp(PL.ground > camLift ? 5 : 3.2, dt));")
rep("  if (dt > 0.05) dt = 0.05;\n", "  if (dt > 0.05) dt = 0.05;\n  dt = beatDt(dt);\n")
rep("IDLEQ.length && STATE !== 'run' && STATE !== 'count') idleWarm(6);", "IDLEQ.length && STATE !== 'run' && STATE !== 'count') idleWarm(2);\n  bgTick(dt);")
rep('  try { update(dt); render(dt); }', '  try { update(dt); renderUi(dt); }')
rep("const ctx = cvs.getContext('2d');", "let ctx = cvs.getContext('2d');"); rep(", fxg = fxc.getContext('2d');", "; let fxg = fxc.getContext('2d');")
rep('\nfunction renderFrame() {\n', '\nfunction renderFrame__v36() {\n')
N = io.open('scripts/v36cam.js', encoding='utf-8').read()
rep('function init() {\n  loadSave();', N + 'function init() {\n  loadSave();')
io.open(P, 'w', encoding='utf-8').write(s); print('mk_p127 ok')
