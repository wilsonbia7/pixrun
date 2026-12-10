import re, sys, os
# v2 look, step 1: true pixel-art rendering. The 3D world is drawn on the same pixel grid as the HUD (W x H) and scaled up with
# nearest-neighbour; the post-process draws 1 px ink outlines, grades warm light against cool shadow, and maps every pixel into the
# world's limited palette through a LUT with ordered (Bayer) dithering. FXAA and depth of field are gone.
P = 'work/index.html'
s = open(P, encoding='utf-8').read()
D = os.path.dirname(os.path.abspath(__file__))

def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, n, a[:90])
    s = s.replace(a, b)

def before(anchor, text):
    rep(anchor, text + anchor)

# ---- the GL canvas is a low-resolution pixel canvas, scaled up crisp
rep('#g{image-rendering:auto}', '#g{image-rendering:crisp-edges;image-rendering:pixelated}')
# ---- render scale is fixed by the art (1 world pixel = 1 HUD pixel); quality steps only trade shadows / bloom / decoration
rep('''const QLAD = [
  { gf: 3, sh: 2048, bloom: 1, dof: 1, sparse: 0 },
  { gf: 2.5, sh: 2048, bloom: 1, dof: 1, sparse: 0 },
  { gf: 2, sh: 1024, bloom: 1, dof: 0, sparse: 0 },
  { gf: 1.6, sh: 1024, bloom: 1, dof: 0, sparse: 1 },
  { gf: 1.3, sh: 1024, bloom: 0, dof: 0, sparse: 1 },
  { gf: 1, sh: 512, bloom: 0, dof: 0, sparse: 1 }
];''', '''const QLAD = [
  { gf: 1, sh: 2048, bloom: 1, dof: 0, sparse: 0 },
  { gf: 1, sh: 1024, bloom: 1, dof: 0, sparse: 0 },
  { gf: 1, sh: 1024, bloom: 1, dof: 0, sparse: 1 },
  { gf: 1, sh: 1024, bloom: 0, dof: 0, sparse: 1 },
  { gf: 1, sh: 512, bloom: 0, dof: 0, sparse: 1 },
  { gf: 1, sh: 512, bloom: 0, dof: 0, sparse: 1 }
];''')
rep('let W = 360, H = 780, SCALE = 3, DPR = 1, GF = 3, GW = 1080, GH = 2340, GF_MAX = 3;', 'let W = 360, H = 780, SCALE = 3, DPR = 1, GF = 1, GW = 360, GH = 780, GF_MAX = 1;')
rep('  GF = Math.min(SCALE, GF_MAX); GW = Math.round(W * GF); GH = Math.round(H * GF);\n  cvs.width = W;', '  GF = 1; GW = W; GH = H;\n  cvs.width = W;')
rep('  const g = Math.min(SCALE, GF_MAX);\n', '  const g = 1;\n')
rep("  RT = new THREE.WebGLRenderTarget(GW, GH, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthTexture: dt, depthBuffer: true });",
    "  RT = new THREE.WebGLRenderTarget(GW, GH, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: dt, depthBuffer: true });")

# ---- palettes + LUT
before('/* ---------- post-process: cel colour + depth outlines + banded pixel sky ---------- */', open(os.path.join(D, 'pal_v2.js'), encoding='utf-8').read() + '\n')
rep("inkCol: { value: new THREE.Color(0x1b1427) }, neb: { value: 0 }\n  },",
    "inkCol: { value: new THREE.Color(0x120d1c) }, neb: { value: 0 },\n"
    "    tLut: { value: PAL.tex }, lutA: { value: 0 }, lutB: { value: 0 }, lutMix: { value: 0 }, ditherK: { value: 0.05 }, gradeK: { value: 0.4 }, satK: { value: 1.08 },\n"
    "    shTint: { value: new THREE.Vector3(0.82, 0.93, 1.12) }, liTint: { value: new THREE.Vector3(1.1, 1.0, 0.86) }, vigK: { value: 0.42 }\n  },")
rep("uniform vec3 sunP; uniform vec3 sunCol; uniform vec4 moonP; uniform float flash; uniform vec3 inkCol; uniform float neb;\nvarying vec2 vUv;",
    "uniform vec3 sunP; uniform vec3 sunCol; uniform vec4 moonP; uniform float flash; uniform vec3 inkCol; uniform float neb;\n"
    "uniform sampler2D tLut; uniform float lutA; uniform float lutB; uniform float lutMix; uniform float ditherK; uniform float gradeK; uniform float satK; uniform vec3 shTint; uniform vec3 liTint; uniform float vigK;\n"
    "varying vec2 vUv;")

NEW_MAIN = r'''float bay2(vec2 a){ a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float bay4(vec2 a){ return bay2(0.5 * a) * 0.25 + bay2(a); }
vec3 lut(vec3 c, float w){
  vec3 i = floor(clamp(c, 0.0, 1.0) * 31.0 + 0.5);
  return texture2D(tLut, vec2((i.b * 32.0 + i.r + 0.5) / 1024.0, (w * 32.0 + i.g + 0.5) / (32.0 * NW))).rgb;
}
void main(){
  vec2 uv = vUv, fc = gl_FragCoord.xy, rp = 1.0 / res;
  float d = texture2D(tDepth, uv).x;
  vec3 col = texture2D(tColor, uv).rgb;
  if (d <= 0.999999) {
    // 1 px ink on the near side of every depth break (silhouettes), fading out in the distance where it would only be noise
    float z0 = ld(d);
    float z1 = ld(texture2D(tDepth, uv + vec2(rp.x, 0.0)).x), z2 = ld(texture2D(tDepth, uv - vec2(rp.x, 0.0)).x);
    float z3 = ld(texture2D(tDepth, uv + vec2(0.0, rp.y)).x), z4 = ld(texture2D(tDepth, uv - vec2(0.0, rp.y)).x);
    float e = (max(max(z1, z2), max(z3, z4)) - z0) / z0, th = 0.06 + z0 * 0.0016;
    float ink = step(th, e) * (1.0 - smoothstep(45.0, 140.0, z0));
    // a lit edge on top of convex shapes (the pixel above is further away and this one faces up): t3ssel8r-style highlight
    float up = (z3 - z0) / z0;
    float hi = step(th, up) * (1.0 - ink) * (1.0 - smoothstep(25.0, 80.0, z0));
    col = mix(col, col * 1.35 + liTint * 0.06, hi * 0.55);
    col = mix(col, col * 0.16 + inkCol * 0.7, ink);
  }
  vec3 bl = texture2D(tBloom1, uv).rgb + texture2D(tBloom2, uv).rgb * 1.2;
  col += bl * bloomK;
  // grade: S-curve on value, cool shadows and warm lights, a touch more saturation
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  float l2 = mix(lum, lum * lum * (3.0 - 2.0 * lum), gradeK);
  col *= l2 / max(lum, 0.001);
  col *= mix(shTint, liTint, smoothstep(0.08, 0.72, l2));
  col = mix(vec3(dot(col, vec3(0.299, 0.587, 0.114))), col, satK);
  vec2 vq = uv - 0.5; col *= 1.0 - vigK * pow(clamp(length(vq * vec2(1.25, 1.0)) * 1.3, 0.0, 1.0), 2.2);
  col += flash;
  // ordered dither, then snap into the palette of this world (cross-fading worlds with the same dither pattern)
  float b = bay4(fc);
  vec3 cd = col + (b - 0.5) * ditherK;
  vec3 o = lut(cd, lutA);
  if (lutMix > 0.0 && b < lutMix) o = lut(cd, lutB);
  gl_FragColor = vec4(o, 1.0);
}`,'''
s, n = re.subn(r'vec3 fxaa\(vec2 uv, vec2 rp\)\{.*?gl_FragColor = vec4\(clamp\(col \+ flash, 0\.0, 1\.0\), 1\.0\);\n\}`,', lambda m: NEW_MAIN, s, flags=re.S)
assert n == 1, n
rep("  depthTest: false, depthWrite: false\n});\nconst skyMat", "  depthTest: false, depthWrite: false, defines: { NW: PAL.NW.toFixed(1) }\n});\nconst skyMat")

# ---- per-world grade, palette row and cross-fade at world borders
rep("  const u = postMat.uniforms;\n  u.skyTop.value.copy(SKYT);",
    "  const u = postMat.uniforms;\n"
    "  { const nx = themeAt(dist + 40), G = GRADE[th]; u.lutA.value = th; u.lutB.value = nx; u.lutMix.value = nx !== th ? clamp(((dist % WORLD_LEN) - (WORLD_LEN - 40)) / 40, 0, 1) : 0;\n"
    "    u.shTint.value.set(G[0], G[1], G[2]); u.liTint.value.set(G[3], G[4], G[5]); }\n"
    "  u.skyTop.value.copy(SKYT);")
before('function updateLighting() {', "// v2 grade per world: shadow tint (rgb), light tint (rgb)\nconst GRADE = [[0.8, 0.93, 1.14, 1.1, 1.0, 0.85], [0.95, 0.8, 1.1, 1.12, 0.98, 0.82], [0.86, 0.93, 1.1, 1.05, 1.02, 0.97], [0.92, 0.82, 1.15, 1.08, 0.98, 0.92]];\n")

open(P, 'w', encoding='utf-8').write(s)
print('p8 ok', len(s.splitlines()))
