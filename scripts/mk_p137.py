#!/usr/bin/env python3
# V38-D · the menu's heroes in the run and in the fight: one painted skin on the old joints
import sys; sys.path.insert(0, 'scripts'); from v38lib import Page
p = Page('mk_p137'); rd = lambda f: open('scripts/' + f, encoding='utf-8').read()
p.add(rd('v38rigart.js') + rd('v38hero3d.js'))
p.rep('const RIG_S = 1.065, HEAD_S = 0.80;', 'const RIG_S = 1.10, HEAD_S = 0.78;')
p.rep('if (R.head) R.head.scale.multiplyScalar(HEAD_S); return R; }', 'if (R.head) R.head.scale.multiplyScalar(HEAD_S); const id = (CHARS[ci] || CHARS[0]).id; return h3Has(id) ? h3Body(R, id) : R; }')
p.rep('const m = on ? MAT.ghost : me.userData.base || MAT.vcRig;', 'const m = on ? me.userData.ghost || MAT.ghost : me.userData.base || MAT.vcRig;')
p.rep('R.shL.position.set(-0.19, ', 'R.shL.position.set(-(R.shx || 0.19), '); p.rep('R.shR.position.set(0.19, ', 'R.shR.position.set(R.shx || 0.19, ')
p.rep('let x = 0.165 * cs, y = 0.06, z = 0.13 * sn;', 'let x = (RIG.h3 ? 0.186 : 0.165) * cs, y = RIG.h3 ? 0.085 : 0.06, z = (RIG.h3 ? 0.158 : 0.13) * sn;')
p.rep('S.push([a, b, 0.084]);', 'S.push([a, b, R.h3 ? 0.112 : 0.084]);'); p.rep('S.push([b, e, 0.078]);', 'S.push([b, e, R.h3 ? 0.095 : 0.078]);')
p.old('robeRepaint', 'v38'); p.add('function robeRepaint() { robeRepaint__v38(); h3Robe(); }')
p.old('robeStep', 'v38'); p.add('function robeStep(dt, o) { robeStep__v38(dt, o); cape3Step(dt, o); }')
p.rep('  BOWH.held = on; const b = RIG.bow;', '  BOWH.held = on; const b = RIG.bow; if (RIG.h3) b.visible = on;')
p.rep('  m.needsUpdate = true;\n', '  m.needsUpdate = true; return m;\n') if p.t.count('  m.needsUpdate = true;\n') == 1 else None
p.done()
