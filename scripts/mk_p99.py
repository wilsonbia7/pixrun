# V31-6: HD sky (moon, clouds, far silhouettes), smaller torches on the fork divider
p = 'work/index.html'
s = open(p).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (old[:80], s.count(old))
    s = s.replace(old, new)

sky = open('scripts/v31sky.js').read()
rep('function initScenery() {', 'function initScenery__v30() {')
rep('function bigMoonCanvas() {', 'function bigMoonCanvas__v30() {')
rep('function cloudGeo(seed) {', 'function cloudGeo__v13(seed) {')
rep('const GEO = {};', sky + '\nconst GEO = {};')
rep('m.gsph(0xffb040, 0, 3.32, z, 0.18); m.gsph(0xffe080, 0, 3.4, z, 0.1);',
    'for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.box(0x2a2420, a * 0.09, 3.27, z + b * 0.09, 0.025, 0.22, 0.025); m.box(0x2a2420, 0, 3.4, z, 0.26, 0.05, 0.26); m.gsph(0xffb040, 0, 3.24, z, 0.075); m.gsph(0xffe080, 0, 3.3, z, 0.04);')
rep('m.gsph(0xffb040, -0.42, 4.0, 1.5, 0.14).gsph(0xffb040, 0.42, 4.0, 1.5, 0.14);', 'm.gsph(0xffb040, -0.42, 4.0, 1.5, 0.09).gsph(0xffb040, 0.42, 4.0, 1.5, 0.09);')
# day lands: white roads and pale skies no longer burn out (a rolling shoulder, a higher bloom threshold)
rep('col = mix(col, 0.8 + (col - 0.8) * 0.45, step(0.8, col));', 'col = mix(col, 0.76 + 0.235 * (1.0 - exp(-max(col - 0.76, 0.0) * 2.4)), step(0.76, col));')
rep('smoothstep(0.82, 1.15, l) * 0.55', 'smoothstep(0.98, 1.4, l) * 0.45')
rep('Pixrun is a portrait 3D endless runner for phones drawn as true low-resolution pixel art with dramatic light', 'Pixrun is a portrait 3D endless runner for phones drawn in high-resolution 3D with sculpted code-built models and dramatic light')
rep('Braziers, fog, palette dithering, stone guardians', 'Braziers, fog, bloom, stone guardians')
open(p, 'w').write(s)
print('mk_p99 ok')
