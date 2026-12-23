# V39: living bosses: springs on every joint, shoves, breath, steps; a white wink on heavy blows only; bigger numbers
import sys; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_p147')
p.old('fgHurtBoss', 'v39')
p.rep("  (D.pose || ARN_LIMB[ARN.kind])(B.R, P, B, dt); if (D.pose2) D.pose2(B.R, P, B, dt);", "  lvbBefore(); (D.pose || ARN_LIMB[ARN.kind])(B.R, P, B, dt); if (D.pose2) D.pose2(B.R, P, B, dt);")
p.rep("  fgFlashMat(B.hitT > 0.05);", "  lvbAfter(dt); if (LVB.fl > 0) LVB.fl -= Math.max(dt, 1 / 120); fgFlashMat(LVB.fl > 0);")
p.rep("if (t.emissive) { t.emissive.set(0xff9a58); t.emissiveIntensity = 0.24; } else if (t.color) t.color.multiplyScalar(1.5);", "if (t.color) t.color.multiplyScalar(1.75);")   # his own colours, lit up
p.rep("(/^[-0-9]/.test(n.s) ? 25 : 17) * n.k, 16, 50) * (n.t < 0.07 ? 1.35 : 1)", "(/^[-0-9]/.test(n.s) ? 33 : 19) * n.k, 18, 62) * (n.t < 0.05 ? 0.7 : n.t < 0.12 ? 1.3 : 1)")
p.rep("const D_ = 6.7 + (D.cam || 0) * 0.5", "const D_ = 6.7 + lvbPull(dt) + (D.cam || 0) * 0.5")
p.rep("aT = Math.atan2(D.h * 0.95 + clamp(B.oy, 0, 3) - py, Db) * R,", "aT = Math.atan2(Math.max(D.h * 0.95 + clamp(B.oy, 0, 3), LVB.top) - py, Db) * R,")
p.rep("fw = clamp((aT - aH) * 2 / (kT + 0.62), 62,", "fw = clamp(LVB.need = (aT - aH) * 2 / (kT + 0.62), 62,")
L = "  const pop = b.t < 0.18 ? 1.35 - (b.t / 0.18) * 0.35 + Math.sin(b.t / 0.18 * PI) * 0.12 : 1, fade = clamp((b.dur - b.t) / 0.25, 0, 1);\n  const px = "
p.rep(L, "  if (FG.on) b.y = H * 0.73;   // under the hero's feet, over nobody\n" + L)
p.rep("g.add(fl, arGround(th), F.shade, F.me);", "if (th === 4) fl.material.color.set(0xb8603c); g.add(fl, arGround(th), F.shade, F.me);")   # the ash arena's seams glowed like yellow neon
p.add(open('scripts/v39boss.js', encoding='utf-8').read())
p.done()
