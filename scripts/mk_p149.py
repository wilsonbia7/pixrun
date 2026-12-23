# V39: bosses talk and have a temper
import sys; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_p149')
p.rep("  o = o || {}; let q = BK_FX.L.find((v) => !v.visible);", "  o = o || {}; if (k !== 'star') { const hh = camera.position.distanceTo(_bv2.set(x, y, z)) * Math.tan(camera.fov * 0.00873), q = Math.max(0.35, Math.min(1, 0.8 * hh / h, 1.9 * hh * W / H / w)); w *= q; h *= q; }   // no blow may hide the two of them\n  let q = BK_FX.L.find((v) => !v.visible);")
p.rep("function fxBook(k, x, y, z, w, h, T, E, o) {", "const _bv2 = new THREE.Vector3();\nfunction fxBook(k, x, y, z, w, h, T, E, o) {")
p.add(open('scripts/v39talk.js', encoding='utf-8').read())
p.done()
