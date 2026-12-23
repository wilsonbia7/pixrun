# V39: chips instead of beads, a hint that is already on the screen is not said twice
import sys; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_p146')
p.add(open('scripts/v39dust.js', encoding='utf-8').read())
p.rep("partMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.55, 1),", "partMesh = new THREE.InstancedMesh(chipGeo(),")
p.rep(": 0.6 + 0.4 * k);\n    _pp.set(p.x, p.y, p.sky", ": p.s > 0.12 ? 0.5 * Math.min(1, k * 1.5) : 0.6 + 0.4 * k);\n    _pp.set(p.x, p.y, p.sky")
p.rep("    const live = FTXT.filter((f) => f.ls && f.life > 0.25).length;", "    const old = FTXT.find((f) => f.ls && f.str === str && f.life > 0.05); if (old) { old.life = Math.max(old.life, Math.min(1, life || 1)); return; }\n    const live = FTXT.filter((f) => f.ls && f.life > 0.25).length;")
p.rep("sfx('kut'); buzz([15, 20, 15]); flash = Math.max(flash, 0.05); score += 500 * mult(); if (typeof matAdd", "sfx('kut'); buzz([15, 20, 15]); rfx('star', laneX(T.lane), T.y, T.z, 2.6, 2.6, 0.24, 'gold', { vz: speed }); score += 500 * mult(); if (typeof matAdd")
p.done()
