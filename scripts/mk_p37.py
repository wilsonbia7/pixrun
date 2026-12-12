# V8-F · Ak Buzul (v8f_ak.js: the land kit of theme 6, its boss the Buz Canavarı, its event ÇIĞ GELİYOR!, the ice wolves) and the
# aurora over it: a sky uniform and a band of rippling teal-to-violet curtains in the sky shader, raised only at night over Ak Buzul
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("nebX: { value: 0 }, flash: { value: 0 },", "nebX: { value: 0 }, aur: { value: 0 }, flash: { value: 0 },")
rep("uniform vec3 sunP; uniform vec3 sunCol; uniform vec4 moonP; uniform float neb; uniform float nebX;",
    "uniform vec3 sunP; uniform vec3 sunCol; uniform vec4 moonP; uniform float neb; uniform float nebX; uniform float aur;")
rep("""    if (nightF > 0.02 && t > 0.03) {""", """    if (aur > 0.0 && t > 0.04) {   // V8-F aurora: curtains hung from a wavering lower edge, teal at the foot and violet above, rays drifting
      float ax = uv.x * 2.2 + time * 0.012;
      float base = 0.3 + sin(ax * 3.1 + sin(ax * 1.7 + time * 0.07) * 1.6) * 0.07 + sin(ax * 9.0 + time * 0.13) * 0.025;
      float hh = t - base, rays = 0.5 + 0.5 * sin(fp.x * 0.19 + sin(fp.x * 0.043 + time * 0.25) * 3.0 + time * 0.4);
      float cur = smoothstep(-0.015, 0.03, hh) * exp(-max(hh, 0.0) * 3.4) * (0.45 + 0.55 * rays);
      vec3 ac = mix(vec3(0.22, 0.86, 0.8), vec3(0.6, 0.38, 0.95), smoothstep(0.02, 0.32, hh));
      col = mix(col, ac, clamp(cur * aur * 0.75, 0.0, 0.8)); gA = max(gA, cur * aur * 0.35);
    }
    if (nightF > 0.02 && t > 0.03) {""")
rep("'moonP', 'neb', 'nebX']) skyMat.uniforms[k]", "'moonP', 'neb', 'nebX', 'aur']) skyMat.uniforms[k]")
rep("function fadeSky(a, b, k) {\n  fadeSky__v8d(a, b, k);", "function fadeSky__v8f(a, b, k) {\n  fadeSky__v8d(a, b, k);")
rep("/* v3 · obstacle fit:", open('scripts/v8f_ak.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p37 ok')
