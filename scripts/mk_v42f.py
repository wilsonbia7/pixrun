"""V45 · design day: the picture stands level on the run (no roll of the lens in a bend or a lane change), the road winds in long calm bends."""
import io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page
p = Page('v45 design')
p.rep("  if (k < 0.5) camera.rotation.z += -curve * 120 - (PL.x - camX) * 0.004;\n", "")
p.rep(" camera.rotation.z += RFX.roll * (0.35 + 0.65 * sh);", "")
p.rep("RFX.roll = lerp(RFX.roll, on ? clamp(-(V29.vx || 0) * 0.0045, -0.042, 0.042) : 0, Math.min(1, dt * 9)); ", "")
p.rep("a = Math.sin(d / 71 + s) * 0.55 + Math.sin(d / 37 + s * 1.7 + 1.3) * 0.45,", "a = Math.sin(d / 118 + s) * 0.7 + Math.sin(d / 73 + s * 1.7 + 1.3) * 0.3,")
p.rep("0, 1)) * 0.0018; let e = 0;", "0, 1)) * 0.0011; let e = 0;"); p.rep("* PI) * 0.0011; }", "* PI) * 0.0006; }")
p.done()
