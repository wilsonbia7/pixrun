# V31-1: high resolution 3D. The pixel pipeline (low internal res, palette LUT, ordered dither, 1px ink) goes;
# the 3D scene is drawn at device resolution with MSAA, real bloom and a soft cel ramp. The 2D UI keeps its pixel grid.
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (a[:90], c); s = s.replace(a, b)

# quality ladder: res = 3D pixels per UI pixel (SCALE is the device's), msaa samples
rep("""  { gf: 1, sh: 2048, bloom: 1, dof: 0, sparse: 0 },
  { gf: 1, sh: 1024, bloom: 1, dof: 0, sparse: 0 },
  { gf: 1, sh: 1024, bloom: 1, dof: 0, sparse: 1 },
  { gf: 1, sh: 1024, bloom: 0, dof: 0, sparse: 1 },
  { gf: 1, sh: 512, bloom: 0, dof: 0, sparse: 1 },
  { gf: 1, sh: 512, bloom: 0, dof: 0, sparse: 1 }""",
"""  { gf: 1, res: 3, msaa: 4, sh: 2048, bloom: 1, dof: 0, sparse: 0 },
  { gf: 1, res: 2.5, msaa: 4, sh: 2048, bloom: 1, dof: 0, sparse: 0 },
  { gf: 1, res: 2, msaa: 4, sh: 1024, bloom: 1, dof: 0, sparse: 0 },
  { gf: 1, res: 2, msaa: 2, sh: 1024, bloom: 1, dof: 0, sparse: 1 },
  { gf: 1, res: 1.5, msaa: 2, sh: 1024, bloom: 1, dof: 0, sparse: 1 },
  { gf: 1, res: 1.25, msaa: 0, sh: 512, bloom: 0, dof: 0, sparse: 1 }""")
rep("const Q_MAN = { high: 0, med: 2, low: 4 };", "const Q_MAN = { high: 0, med: 2, low: 4 };\nconst gfFor = (i) => Math.max(1, Math.min(SCALE, (QLAD[i] && QLAD[i].res) || 1));")
rep("  GF = 1; GW = W; GH = H;\n  cvs.width = W;", "  GF = gfFor(QUAL.idx); GW = Math.round(W * GF); GH = Math.round(H * GF);\n  cvs.width = W;")
rep("""  GF_MAX = q.gf;
  const g = 1;
  if (g !== GF) { GF = g; GW = Math.round(W * GF); GH = Math.round(H * GF); onResizedGL(); }""",
"""  GF_MAX = gfFor(idx);
  const g = GF_MAX, ms = q.msaa | 0;
  if (g !== GF || (RT && RT.samples !== ms)) { GF = g; GW = Math.round(W * GF); GH = Math.round(H * GF); onResizedGL(); }""")
rep("RT = new THREE.WebGLRenderTarget(GW, GH, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: dt, depthBuffer: true });",
    "RT = new THREE.WebGLRenderTarget(GW, GH, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthTexture: dt, depthBuffer: true, samples: (QLAD[QUAL.idx] || QLAD[0]).msaa | 0 });")

# post: no ink, no palette, no ordered dither; gentle filmic roll-off and a 1/255 grain against banding
a = s.index("  if (d <= 0.999999) {\n    // 1 px ink")
b = s.index("  vec3 bl = texture2D(tBloom1, uv).rgb")
s = s[:a] + s[b:]
a = s.index("  // ordered dither, then snap into the palette of this world")
b = s.index("  gl_FragColor = vec4(o, 1.0);\n}", a)
s = s[:a] + "  vec3 o = clamp(col + (h21(fc + fract(time * 7.0)) - 0.5) / 255.0, 0.0, 1.0);\n" + s[b:]

# bloom: the glow mask plus a soft threshold on anything very bright (metal glints, fire, eyes, sky)
rep("varying vec2 vUv; vec3 s(vec2 o){ vec4 c = texture2D(tColor, vUv + o * px); return c.rgb * c.a; }",
    "varying vec2 vUv; vec3 s(vec2 o){ vec4 c = texture2D(tColor, vUv + o * px); float l = max(c.r, max(c.g, c.b)); return c.rgb * clamp(c.a + smoothstep(0.82, 1.15, l) * 0.55, 0.0, 1.0); }")

# cel ramp: from three hard bands to a soft terminator, so round shapes read as volumes
a = s.index("const toonRamp = new THREE.DataTexture(")
b = s.index("\n", a)
s = s[:a] + "const toonRamp = new THREE.DataTexture(new Uint8Array(Array.from({ length: 64 }, (_, i) => { const t = i / 63, s = clamp((t - 0.3) / 0.6, 0, 1), e = s * s * (3 - 2 * s); return Math.round(84 + 171 * (0.18 * t + 0.82 * e)); })), 64, 1, THREE.RedFormat);" + s[b:]

# repeating ground textures: smooth up close (text plaques keep their crisp pixels)
rep("  t.magFilter = THREE.NearestFilter;\n  t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;",
    "  t.magFilter = rx || smoothFar ? THREE.LinearFilter : THREE.NearestFilter;\n  t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;")
open(p, 'w').write(s)
print('mk_p94 ok')
