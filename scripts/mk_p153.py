# V40: the horizon passes by, the road winds, the roadside changes and is laid anew every run
import sys; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_p153')
p.rep("""else { x = mod(floor(w * (j == 1 ? 1.0 : 1.12) + drift + (j == 1 ? 150.0 : 150.0 + 540.0) + 11200.0), 1120.0); on = step(x, 383.5); x = min(x, 383.0) + (j == 1 ? 0.0 : 512.0); }""",
"""else { vec4 L = j == 1 ? lA : lB; if (L.x < 0.02) continue; ls = L.x; lt4 = L.w; float mr = mod(L.z, 2.0), pc = floor(L.z * 0.5); y = floor((py - fY.y + 26.0 * L.w * L.w) / ls); x = floor((fp.x - cx - L.y) / ls + 192.0); on = step(0.0, x) * step(x, 383.5); if (mr > 0.5) x = 383.0 - x; x = clamp(x, 0.0, 383.0) + pc * 512.0; }""")
p.rep("h = j == 0 ? 144.0 : j == 3 ? 102.0 : 312.0, r0 = j == 0 ? 312.0 : j == 3 ? 456.0 : 0.0, x, on = 1.0;", "h = j == 0 ? 144.0 : j == 3 ? 102.0 : 312.0, r0 = j == 0 ? 312.0 : j == 3 ? 456.0 : 0.0, x, on = 1.0, ls = 1.0, lt4 = 0.0;")
p.rep("vec4 q = B ? texture2D(tPB, uv) : texture2D(tPA, uv); if (q.a < 0.5) {", """vec4 q = B ? texture2D(tPB, uv) : texture2D(tPA, uv);
          if (ls < 0.96 && (j == 1 || j == 2) && !lk) { vec3 sc4 = vec3(0.0); float sa4 = 0.0, sg4 = 0.0; for (int m = 0; m < 9; m++) { vec2 of = (vec2(mod(float(m), 3.0), floor(float(m) / 3.0)) - 1.0) / (ls * 3.0) / vec2(1024.0, 558.0); vec4 t4 = B ? texture2D(tPB, uv + of) : texture2D(tPA, uv + of); float o4 = step(0.5, t4.a); sc4 += t4.rgb * o4; sa4 += o4; sg4 += o4 * step(t4.a, 0.9); } q = vec4(sc4 / max(sa4, 1.0), sa4 < 4.5 ? 0.0 : sg4 > sa4 * 0.4 ? 0.78 : 1.0); }
          if (q.a < 0.5) {""")
p.rep("if (lk) hz = max(hz, 0.58); hz *= hzK;", "if (j == 1 || j == 2) hz *= 1.2 - 1.05 * smoothstep(0.1, 0.85, lt4); if (lk) hz = max(hz, 0.58); hz *= hzK;")
p.rep("uniform float drift; uniform float hzK;'", "uniform float drift; uniform float hzK; uniform vec4 lA; uniform vec4 lB; uniform vec4 ck;'")
p.rep("const r = mulberry32(c * 7919 + 11), z0 = c * FLD.CH;", "const r = mulberry32(c * 7919 + 11 + rs40() * 131), z0 = c * FLD.CH, S4 = st40(z0), G4 = S4.q;")
p.rep("let m = n * (QUAL.sparse ? 0.55 : 1);", "let m = n * (QUAL.sparse ? 0.55 : 1) * (k === 't' ? (xa < 15 ? G4.t : G4.f) : k === 'm' ? G4.m : G4.s);")
p.rep("id = K[Math.floor(r() * K.length)], q = LSM[th][1][id], sc = sa + (sb - sa) * r(),", "id = pick40(K, S4.i, r, k === 's' ? 4 : 2), q = LSM[th][1][id], sc = (sa + (sb - sa) * r()) * (k === 's' ? 1 : G4.z),")
p.rep("let x = xa + (xb - xa) * u, y;", "let x = xa + (xb - xa) * u + (k === 's' ? 0 : xa < 15 ? G4.x : 0), y;")
p.rep("(j == 0 ? 96.0 : j == 1 ? 176.0 : 268.0) * S), x = floor(fp.x - cx", "((j == 0 ? 96.0 : j == 1 ? 176.0 : 268.0) + (j == 0 ? ck.y : j == 1 ? ck.z : ck.w)) * S), x = floor(ck.x + fp.x - cx")
p.rep("if (q.a < 0.9) c3 = mix(q.rgb, c3, 0.25);\n          col", "if (q.a < 0.9) c3 = mix(q.rgb, c3, 0.25); if (j == 1 || j == 2) c3 = max(c3, (skyHor * 1.3 + vec3(0.05, 0.07, 0.11)) * nightF * nightF);   // a trunk still stands out at night\n          col")
p.add(open('scripts/v40road.js', encoding='utf-8').read())
p.done()
