"""V35: the HD-2D look (scripts/v35px.js): art-pixel grid, outlines, palettes, soft light over hard pixels."""
import io, os, sys
P = 'work/index.html'; s = io.open(P, encoding='utf-8').read()
J = lambda n: io.open('scripts/' + n, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    if s.count(a) != n: print('mk_p122: %d x %r' % (s.count(a), a[:90])); sys.exit(1)
    s = s.replace(a, b)
rep("function renderFrame__v37() {\n", "function renderFrame__v31() {\n")
rep("function onResizedGL() {", J('v35px.js') + J('v35sky.js') + "function onResizedGL__v31() {")
rep("for (let th = 0; th < NTH; th++) if (FAR[th]) for (const b of FAR[th].bands) b.rotation.y += curve * v * dt * 1.1;", "skPan += curve * v * dt * 1.1;")
# the scene is drawn twice as fine as the grid: finer would only cost battery
rep("""  { gf: 1, res: 3, msaa: 4, sh: 2048, bloom: 1, dof: 0, sparse: 0 },
  { gf: 1, res: 2.5, msaa: 4, sh: 2048, bloom: 1, dof: 0, sparse: 0 },
  { gf: 1, res: 2, msaa: 4, sh: 1024, bloom: 1, dof: 0, sparse: 0 },
  { gf: 1, res: 2, msaa: 2, sh: 1024, bloom: 1, dof: 0, sparse: 1 },
  { gf: 1, res: 1.5, msaa: 2, sh: 1024, bloom: 1, dof: 0, sparse: 1 },
  { gf: 1, res: 1.25, msaa: 0, sh: 512, bloom: 0, dof: 0, sparse: 1 }""", """  { gf: 1, res: 2, msaa: 4, sh: 2048, bloom: 1, dof: 0, sparse: 0 },
  { gf: 1, res: 2, msaa: 4, sh: 1024, bloom: 1, dof: 0, sparse: 0 },
  { gf: 1, res: 2, msaa: 0, sh: 1024, bloom: 1, dof: 0, sparse: 0 },
  { gf: 1, res: 2, msaa: 0, sh: 1024, bloom: 1, dof: 0, sparse: 1 },
  { gf: 1, res: 1, msaa: 4, sh: 1024, bloom: 1, dof: 0, sparse: 1 },
  { gf: 1, res: 1, msaa: 0, sh: 512, bloom: 0, dof: 0, sparse: 1 }""")
# palettes: a land's own colours first; what none of them is near falls on a fixed lattice of lightness, chroma and hue (no jump from orange to grey)
rep("const NW = WORLDS.length, S = 32,", "const LB = new Float32Array(32 * 32 * 32 * 3), SN = new Float32Array(32 * 32 * 32 * 3); for (let g = 0, i = 0; g < 32; g++) for (let b = 0; b < 32; b++) for (let r = 0; r < 32; r++, i += 3) { const q = lab(r / 31, g / 31, b / 31); LB.set(q, i); let C = Math.hypot(q[1], q[2]), h = Math.atan2(q[2], q[1]) * 180 / Math.PI; const L = Math.round(q[0] / 0.068) * 0.068; C = C < 0.012 ? 0 : C < 0.034 ? 0.024 : C < 0.06 ? 0.046 : C < 0.092 ? 0.075 : C < 0.13 ? 0.11 : C < 0.175 ? 0.15 : 0.2; h = Math.round(h / 20) * 20; SN.set(lch(L, C, h), i); }\n  const NW = WORLDS.length, S = 32,")
rep("const q = lab(r / 31, g / 31, b / 31);\n      let best", "const qi = ((g * S + b) * S + r) * 3, q = [LB[qi], LB[qi + 1], LB[qi + 2]];\n      let best")
rep("const c = P[best], o = (((w", "const c = bd > 0.0021 ? [SN[qi], SN[qi + 1], SN[qi + 2]] : P[best], o = (((w")
# light in four bands with a short soft step between them
rep("return Math.round(84 + 171 * (0.18 * t + 0.82 * e)); })), 64", "const st = (a) => clamp((t - a) / 0.035 + 0.5, 0, 1); return Math.round(255 * (0.36 + 0.2 * st(0.34) + 0.22 * st(0.56) + 0.22 * st(0.78)) + e * 0); })), 64")
rep("U.uDet = { value: 1 };", "U.uDet = { value: 0.5 };"); rep("U.uBump = { value: 0.03 };", "U.uBump = { value: 0.012 };")
# the underworld is dark, not flat: a violet haze far off, gold falling from above, cold bone light on the stones
rep("theme: { sky: [[0x0e0b14, 0x261e30], [0x0e0b14, 0x2a1e2a], [0x0a080e, 0x1e1824]], glow: 0xd8b040, hemi: [[0x7a7090, 0x2a2018], [0x5a5070, 0x1a1410]], sun: [0x9a90b0, 0x9a90b0, 0x7a7090], far: [[0x1a1622, 0x16121e], [0x141018, 0x120e16]]", "theme: { sky: [[0x140e26, 0x54365e], [0x140e26, 0x5c3650], [0x100a20, 0x4c3058]], glow: 0xd8b040, hemi: [[0xa898d0, 0x4a3428], [0x8a7cb4, 0x3a2820]], sun: [0xffd8a0, 0xffd8a0, 0xf0c890], far: [[0x2c2140, 0x3e2c50], [0x261c38, 0x382848]]")
rep("light: () => ({ sunI: 0.42, hemiI: 0.78, fogN: 9, fogF: 96, roadE: 0.95 }),", "light: () => ({ sunI: 0.6, hemiI: 0.95, fogN: 12, fogF: 118, roadE: 0.95 }),")
io.open(P, 'w', encoding='utf-8').write(s); print('mk_p122 ok')
