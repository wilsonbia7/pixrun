# V31-2: sculpt kit (v31k.js), per-vertex gloss in the cel shader, and new part geometry (v31*.js) looked up by cache key.
import glob, os
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (a[:90], c); s = s.replace(a, b)
js = open('scripts/v31k.js').read()
for f in ['scripts/v31boss1.js', 'scripts/v31boss2.js', 'scripts/v31boss3.js']:
    if os.path.exists(f): js += '\n' + open(f).read()
rep("const GEO = {};\nfunction cached(key, fn) { return GEO[key] || (GEO[key] = fn()); }",
    js + "\nconst GEO = {};\nfunction cached(key, fn) { return GEO[key] || (GEO[key] = (V31S[key] || fn)()); }")
# merged models carry gloss (0 for the old primitives)
rep("const pos = new Float32Array(n), nor = new Float32Array(n), col = new Float32Array(n);\n  let o = 0;",
    "const pos = new Float32Array(n), nor = new Float32Array(n), col = new Float32Array(n), spc = new Float32Array(n / 3);\n  { let q = 0; for (const p of parts) { const a = p.attributes.aSpec; if (a) spc.set(a.array, q); q += p.attributes.position.count; } }\n  let o = 0;")
a = s.index('function merge(parts) {'); b = s.index('computeBoundingSphere', a)
assert s[a:b].count("const g = new THREE.BufferGeometry();") == 1
s = s[:a] + s[a:b].replace("const g = new THREE.BufferGeometry();", "const g = new THREE.BufferGeometry();\n  g.setAttribute('aSpec', new THREE.BufferAttribute(spc, 1));") + s[b:]
# gloss: a sun highlight plus a soft sky reflection at grazing angles
rep("sh.vertexShader = 'varying vec3 vOP;\\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\\nvOP = position;');",
    "sh.vertexShader = 'attribute float aSpec;\\nvarying float vSpec;\\nvarying vec3 vOP;\\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\\nvOP = position;\\nvSpec = aSpec;');")
rep("sh.fragmentShader = 'uniform highp sampler3D uN3;\\n", "sh.fragmentShader = 'varying float vSpec;\\nuniform highp sampler3D uN3;\\n")
rep(".replace('#include <opaque_fragment>', 'float rimT = 1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0);\\n",
    ".replace('#include <opaque_fragment>', 'float rimT = 1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0);\\nif (vSpec > 0.001) {\\n  vec3 sN = normalize(vNormal), sV = normalize(vViewPosition), sR = reflect(-sV, sN);\\n  vec3 env = mix(vec3(0.1, 0.08, 0.12), uRim, smoothstep(-0.35, 0.75, sR.y));\\n  outgoingLight += vSpec * env * (0.09 + 0.38 * pow(rimT, 2.0)) * (0.35 + diffuseColor.rgb);\\n  #if NUM_DIR_LIGHTS > 0\\n  vec3 sH = normalize(directionalLights[0].direction + sV);\\n  outgoingLight += vSpec * directionalLights[0].color * (pow(max(dot(sN, sH), 0.0), 48.0) * 0.55 + pow(max(dot(sN, sH), 0.0), 8.0) * 0.07);\\n  #endif\\n}\\n")
open(p, 'w').write(s)
print('mk_p95 ok')
