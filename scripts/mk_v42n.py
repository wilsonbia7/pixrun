"""V53 · the same air, better made: effects never hide the hero or the giant's face, dust takes the light of the land (scripts/v53guzel.js)"""
import io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page; from v43lib import lay
p = Page('v53'); H = os.path.dirname(os.path.abspath(__file__)); rd = lambda f: io.open(os.path.join(H, f), encoding='utf-8').read()
# the drawn blows flow from one picture into the next instead of jumping
p.rep("vec4 bk50(){ float f = floor(uF + 0.01); vec2 u = vec2(clamp(vU.x, 0.004, 0.996), 1.0 - clamp(vU.y, 0.004, 0.996)); return texture2D(tB, (u + vec2(mod(f, 4.0), floor(f * 0.25))) / vec2(4.0, 3.0)); }",
      "vec4 bk50(){ float f = floor(uF + 0.01), g = min(f + 1.0, 11.0); vec2 u = vec2(clamp(vU.x, 0.004, 0.996), 1.0 - clamp(vU.y, 0.004, 0.996)); vec4 a = texture2D(tB, (u + vec2(mod(f, 4.0), floor(f * 0.25))) / vec2(4.0, 3.0)), b = texture2D(tB, (u + vec2(mod(g, 4.0), floor(g * 0.25))) / vec2(4.0, 3.0)); float k = clamp(uF - f, 0.0, 1.0), al = mix(a.a, b.a, k); return vec4(mix(a.rgb * a.a, b.rgb * b.a, k) / max(al, 0.001), al); }")
p.rep("u.uF.value = Math.min(11, Math.floor(n * 12)); if (o.al)", "u.uF.value = Math.min(11, n * 12); if (o.al)")
p.rep("u.uF.value = Math.min(11, Math.floor(n * 12)); u.uA.value = n > 0.72", "u.uF.value = Math.min(11, n * 12); u.uA.value = n > 0.72")
p.rep("u.c3.value.set(E.a); if (o.dust) {", "u.c3.value.set(E.a); u.uG.value = o.dust ? 0 : 0.16; if (o.dust) {")
p.rep("pool.material = pool.material.clone(); pool.material.color.set(0xe08a50);", "lava53(pool);")
p.rep("u.uG.value = el === 'dust' ? 0 : 0.16;", "u.uG.value = el === 'dust' || el === 'bone' ? 0 : 0.16;")
p.rep('bone: [0xffffff, 0xe8d0a8, 0x8a7258]', 'bone: [0xdcc8a4, 0xac9474, 0x6c5846]')
# snow on a ramp or a roof: evening snow with soft drifts, not a white sheet with thin lines
p.rep('vec3 a = vC42 < 1.5 ? vec3(0.80, 0.88, 0.98) : vec3(0.86, 0.62, 0.32), b = vC42 < 1.5 ? vec3(0.47, 0.60, 0.86) : vec3(0.60, 0.35, 0.16);', 'vec3 a = vC42 < 1.5 ? vec3(0.56, 0.66, 0.84) : vec3(0.80, 0.56, 0.29), b = vC42 < 1.5 ? vec3(0.27, 0.37, 0.62) : vec3(0.54, 0.31, 0.15);')
p.rep('if (n > 0.0 || o) diffuseColor.rgb = n > 1.0 || (o && n < 0.0) ? a * 0.94 : n > 0.62 ? a * 0.86 : n > 0.07 ? a : b;', 'if (n > 0.0 || o) diffuseColor.rgb = mix(b, a, o ? 0.25 + 0.75 * smoothstep(-1.3, 1.5, n + 0.5 * sin(p.x * 5.0 + p.y * 3.0)) : smoothstep(0.0, 0.5, n));')
# a ring of light that stands on the ground is a whole ring: only its depth steps forward, so the floor does not cut it flat
p.rep('p.xy += mat2(k, s, -s, k) * o; gl_Position = projectionMatrix * p; }`', 'p.xy += mat2(k, s, -s, k) * o; gl_Position = projectionMatrix * p; if (iR.z > 2.5) { vec4 b = projectionMatrix * vec4(p.xy, min(p.z + iP.w * 1.3, -0.6), 1.0); gl_Position.z = b.z / b.w * gl_Position.w; } }`')
# a hit is still red at the edges, but the picture stays readable
p.rep("edge(HPFX.a, 'rgba(210,30,24,', 44)", "edge(HPFX.a * 0.72, 'rgba(210,30,24,', FG.on ? 30 : 40)")
p.rep("fgVign(Math.max(low, FG.flashT > 0 ? Math.min(1, FG.flashT * 2) : 0))", "fgVign(Math.max(low * 0.62, FG.flashT > 0 ? Math.min(0.62, FG.flashT * 1.8) : 0))", 2)
# the word of the closing ring stands under him, not before the giant
p.rep("lab46(on ? 'Şimdi dokun!' : 'Bekle…', s[0], s[1] - 74,", "lab46(on ? 'Şimdi dokun!' : 'Bekle…', s[0], Math.min(s[1] + 46, H - 134),")
# a coin that has reached him shrinks away instead of standing between him and the eye
p.rep("mg ? c.yy : c.y, z), _cq, _cs);", "mg ? c.yy : c.y, z), _cq, _cs.setScalar(mg ? 1 - 0.5 * Math.min(1, c.mag) : z > 0 ? Math.max(0.15, 1 - z * 0.75) : 1));")
lay(p, rd('v53guzel.js'))
p.done()
