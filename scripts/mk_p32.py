# V8-A · Kut light instead of the blink (v8a.js); theme fixes and sky creatures (v8a2.js)
import re
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
# overrides
for f in ['doRevive()', 'evModel(name)', 'evObj(name)', 'updateEvents(dt, active, skyOnly)', 'syncRoadEvent(e)', 'cloudGeo(seed)', 'bigMoonCanvas()']:
    name, args = f.split('(', 1)
    rep('function ' + f + ' {', 'function ' + name + '__v8a(' + args + ' {')
# the hero no longer blinks while protected: the Kut light shows it
rep("  Rg.root.visible = !(PL.inv > 0 && DASH.t <= 0 && !PL.dead && Math.floor(time * 14) % 2 === 0);", "  Rg.root.visible = true; kutStep(dt); lookStep(dt);")
# ending power-ups shrink and fade instead of blinking
rep("blink = (t) => ACTIVE[t] > 2 || Math.floor(time * 8) % 2 === 0;", "blink = () => true;")
rep("  PUFX.lode.visible = mg && blink('magnet');", "  PUFX.lode.visible = mg && blink('magnet'); PUFX.lode.scale.setScalar(0.42 * puEndK('magnet'));")
rep("  PUFX.arm.visible = sh && blink('shield');", "  PUFX.arm.visible = sh && blink('shield'); PUFX.arm.scale.setScalar(puEndK('shield'));")
# theme fixes (v8a2.js): wingbeats, crystal lane inlays, warm night light, the obstacle rim calmer at night
rep("const f = Math.sin(time * 9 + j * 0.7) * 0.75;", "const f = evFlap(time + j * 0.31, 10.5, 0.78);")
rep("Math.sin(time * 34 + j * 1.3) * 0.9", "Math.sin(time * 21 + j * 1.3) * 0.95")
rep("const f = Math.sin(e.t * 0.7) > 0.8 ? Math.sin(time * 9) * 0.55 : 0.06;", "const fk = clamp((Math.sin(e.t * 0.7) - 0.72) * 7, 0, 1), f = lerp(-0.12, Math.sin(time * 6.5) * 0.6, fk);")
rep("""    if (emissive) { g.fillStyle = 'rgba(63,230,255,0.22)'; g.beginPath(); g.roundRect(xb - 8, y + 6, 16, 76, 8); g.fill(); }
    g.fillStyle = emissive ? '#5ff0ff' : '#2a9ec0'; g.beginPath(); g.roundRect(xb - 3, y + 12, 6, 64, 3); g.fill();
""", """    // V8-A: three cut crystals set in a dark groove (were neon tubes); a facet catches the light, the lower half is in shade
    if (!emissive) { g.fillStyle = '#231c3c'; g.fillRect(xb - 5, y + 10, 10, 70); }
    for (let j = 0; j < 3; j++) {
      const cy = y + 22 + j * 23, hw = j === 1 ? 4.5 : 3.5, hh = j === 1 ? 9 : 7;
      g.fillStyle = emissive ? (j === 1 ? 'rgba(84,196,214,0.8)' : 'rgba(64,150,180,0.6)') : (j === 1 ? '#3a86a4' : '#2e6a8c');
      g.beginPath(); g.moveTo(xb, cy - hh); g.lineTo(xb + hw, cy); g.lineTo(xb, cy + hh); g.lineTo(xb - hw, cy); g.closePath(); g.fill();
      if (!emissive) { g.fillStyle = '#1c4660'; g.beginPath(); g.moveTo(xb, cy); g.lineTo(xb + hw, cy); g.lineTo(xb, cy + hh); g.closePath(); g.fill(); g.fillStyle = '#9fdcec'; g.fillRect(xb - 1.5, cy - hh + 3, 1.5, 3); }
    }
""")
rep("g.fillStyle = emissive ? '#ff9ae8' : '#b86bc8';", "g.fillStyle = emissive ? '#a86ab8' : '#8a5aa0';")
rep("new THREE.SpotLight(0xffffff, 0, 30, 0.45, 0.7, 1.3)", "new THREE.SpotLight(0xffe4bc, 0, 30, 0.45, 0.7, 1.3)")
rep("headL.intensity = nightF * 24 * (menu ? 0 : 1);", "headL.intensity = nightF * 17 * (menu ? 0 : 1);")
rep("U.uDet = { value: 1 };", "U.uDet = { value: 1 }; U.uObK = { value: 1 };")
rep("sh.uniforms.uDet = U.uDet;", "sh.uniforms.uDet = U.uDet; sh.uniforms.uObK = U.uObK;")
rep("'uniform highp sampler3D uN3;\\nuniform vec3 uRim;", "'uniform highp sampler3D uN3;\\nuniform float uObK;\\nuniform vec3 uRim;")
rep("obRim * 0.75 * float(OB_RIM)", "obRim * 0.75 * float(OB_RIM) * uObK")
rep("OB_RIM: '1.0', GLOW_A: 'obRim * 0.7' }", "OB_RIM: '1.0', GLOW_A: 'obRim * 0.7 * uObK' }")
rep("OB_RIM: '0.35', GLOW_A: 'obRim * 0.12' }", "OB_RIM: '0.35', GLOW_A: 'obRim * 0.12 * uObK' }")
rep("/* v3 · obstacle fit:", open('scripts/v8a.js').read() + open('scripts/v8a2.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p32 ok')
