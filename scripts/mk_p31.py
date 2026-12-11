# v7-D · BURGU + ÂLEM: a portal into the Golden Sky Dream or the Shadow Realm (an instant world change) and a 360° corkscrew road inside
# it (v7d.js). The turn is visual only: every curve-aware material turns the track about the road's axis in the vertex shader.
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
# overrides (the v7c ones are wrapped again)
for f in ['bendPatch(sh)', 'mult()', 'updateLighting()', 'bigPlan(z0, nb)', 'updatePowerups(dt)', 'resetSpawner(z0)', 'addPU(lane, z, y)', 'puSpotY(l, z)', 'crPlan(z0, nb)', 'tgNext(z)']:
    name, args = f.split('(', 1)
    rep('function ' + f + ' {', 'function ' + name + '__v7d(' + args + ' {')
# two more palettes in the LUT: 4 · Altın Gök Rüyası, 5 · Gölge Âlemi
rep("""      ...ramp(2, 0.78, 0.94, 300, 280, 0.06, 0.05, 0.04), ...ramp(3, 0.18, 0.5, 255, 240, 0.04, 0.06, 0.05)]
  ];""", """      ...ramp(2, 0.78, 0.94, 300, 280, 0.06, 0.05, 0.04), ...ramp(3, 0.18, 0.5, 255, 240, 0.04, 0.06, 0.05)],
    // 4 · v7 Golden Sky Dream: lavender shadows to cream, amber to gold, rose and peach, pale ivory gold (the road reads as warm marble, not ice), white-gold light
    () => [...ramp(7, 0.22, 0.95, 290, 85, 0.04, 0.07, 0.05), ...ramp(6, 0.38, 0.92, 45, 95, 0.08, 0.15, 0.1), ...ramp(4, 0.45, 0.86, 15, 40, 0.08, 0.13, 0.08),
      ...ramp(4, 0.5, 0.9, 75, 90, 0.03, 0.05, 0.04), ...ramp(3, 0.35, 0.72, 330, 350, 0.05, 0.09, 0.07), ...ramp(2, 0.95, 0.99, 90, 90, 0.02, 0.03, 0.02)],
    // 5 · v7 Shadow Realm: black-violet, crimson to blood red, embers, ash and bone, a cold spirit cyan
    () => [...ramp(7, 0.07, 0.6, 290, 310, 0.03, 0.07, 0.05), ...ramp(5, 0.2, 0.66, 12, 32, 0.1, 0.19, 0.16), ...ramp(3, 0.6, 0.88, 45, 70, 0.1, 0.14, 0.08),
      ...ramp(3, 0.55, 0.86, 80, 85, 0.01, 0.02, 0.015), ...ramp(2, 0.6, 0.85, 195, 185, 0.08, 0.1, 0.07), ...ramp(3, 0.3, 0.6, 280, 300, 0.08, 0.13, 0.1)]
  ];""")
# the sky: it can wheel round the road's vanishing point, and it draws the two realms
rep("uniform vec3 sunP; uniform vec3 sunCol; uniform vec4 moonP; uniform float neb; uniform float nebX;\nvarying vec2 vUv;",
    "uniform vec3 sunP; uniform vec3 sunCol; uniform vec4 moonP; uniform float neb; uniform float nebX;\nuniform vec4 uSR; uniform vec2 uSRes; uniform float uRealm;\nvarying vec2 vUv;")
rep("  vec2 uv = vUv, fc = gl_FragCoord.xy, fp = fc / pxs;", """  vec2 uv = vUv, fc = gl_FragCoord.xy;
  if (uSR.z > 0.0) { vec2 dd = fc - uSR.zw; fc = uSR.zw + vec2(uSR.x * dd.x + uSR.y * dd.y, uSR.x * dd.y - uSR.y * dd.x); uv = fc / uSRes; }
  vec2 fp = fc / pxs;""")
rep("    col += (h21(fc + fract(time * 7.0)) - 0.5) / 160.0;", """    if (uRealm > 0.5) {
      float hv = uv.y - horizonV; vec2 asp = vec2(uSRes.x / uSRes.y, 1.0);
      if (uRealm < 1.5) {   // Altın Gök Rüyası: a sea of cloud below the horizon, a great low sun with slow rays, gold dust
        float cl = 0.5 + 0.5 * sin(uv.x * 11.0 + time * 0.04 + sin(uv.y * 31.0 + uv.x * 5.0) * 1.4);
        float cl2 = 0.5 + 0.5 * sin(uv.x * 23.0 - time * 0.03 + sin(uv.y * 57.0) * 2.0);
        col = mix(col, mix(vec3(0.96, 0.78, 0.58), vec3(1.0, 0.93, 0.8), (0.55 + 0.3 * cl + 0.15 * cl2) * smoothstep(-0.55, 0.0, hv)), smoothstep(0.0, -0.035, hv));
        vec2 q = (uv - vec2(0.3, horizonV + 0.08)) * asp; float r = length(q), ang = atan(q.y, q.x);
        col += vec3(1.0, 0.78, 0.42) * exp(-r * 6.0) * 0.45 * (0.65 + 0.35 * sin(ang * 12.0 + time * 0.2));
        float disc = smoothstep(0.064, 0.058, r);
        col = mix(col, vec3(1.0, 0.97, 0.86), disc); gA = max(gA, disc * 0.9 + exp(-r * 12.0) * 0.3);
        float dust = step(0.993, h21(floor(fp / 2.0))) * (0.5 + 0.5 * sin(time * 2.0 + h21(floor(fp / 2.0) + 3.1) * 40.0));
        col = mix(col, vec3(1.0, 0.9, 0.6), dust * 0.6);
      } else {   // Gölge Âlemi: an abyss below the horizon, a red glow along its rim, a black sun in a crimson corona, red streaks
        col = mix(col, vec3(0.03, 0.005, 0.02), smoothstep(0.0, -0.2, hv));
        col += vec3(0.45, 0.04, 0.1) * exp(-abs(hv) * 24.0) * 0.6;
        vec2 q = (uv - vec2(0.7, horizonV + 0.27)) * asp; float r = length(q), ang = atan(q.y, q.x);
        float cor = clamp(exp(-max(0.0, r - 0.07) * 24.0) * (0.75 + 0.25 * sin(ang * 9.0 - time * 0.6) * sin(ang * 4.0 + time * 0.3)), 0.0, 1.0);
        col = mix(col, vec3(1.0, 0.2, 0.12), cor * 0.85);
        float disc = smoothstep(0.074, 0.068, r);
        col = mix(col, vec3(0.012, 0.0, 0.008), disc); gA = max(gA, cor * (1.0 - disc) * 0.8);
        float st = smoothstep(0.985, 1.0, sin(uv.y * 140.0 + sin(uv.x * 6.0 + time * 0.3) * 3.0)) * smoothstep(0.0, 0.2, hv);
        col = mix(col, vec3(0.6, 0.05, 0.12), st * 0.35);
      }
    }
    col += (h21(fc + fract(time * 7.0)) - 0.5) / 160.0;""")
# the gold realm counts every coin twice
rep("c.taken = true; coinsRun++; score += 5 * mult();", "c.taken = true; coinsRun += realmCoinK(); score += 5 * mult();")
rep("/* v3 · obstacle fit:", open('scripts/v7d.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p31 ok')
