#!/usr/bin/env python3
# V33-A · Blender models: decoder, blobs, bumped obstacle surface, camera-side fill light
import io, base64, os, re
F = 'work/index.html'
s = io.open(F, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    if c != n: raise SystemExit('mk_p101: %d× %r' % (c, a[:90]))
    s = s.replace(a, b)
order = ['land0', 'land1', 'land2', 'land3', 'land4', 'land5', 'land6', 'land7', 'land8', 'pits', 'blocks', 'traps', 'decora', 'decorb', 'decorc', 'decord', 'coll', 'fxm', 'arena', 'items', 'coin', 'chase']
blobs = []
for n in order:
    p = 'art/out/%s.bin' % n
    if os.path.exists(p): blobs.append("'" + base64.b64encode(open(p, 'rb').read()).decode() + "'")
import zlib, json, glob, struct
rigs = []
if not os.environ.get('NORIG'):
    for p in sorted(glob.glob('art/out/rig_*.bin')) + [q for q in ('art/out/gear.bin',) if os.path.exists(q)]:
        z = open(p, 'rb').read(); raw = zlib.decompress(z[4:], -15); n = struct.unpack('<I', raw[:4])[0]; ks = []
        for h in json.loads(raw[28:28 + n]):
            if h[0] not in ks: ks.append(h[0])
        rigs.append("{ k: %s, b: '%s' }" % (json.dumps(ks, separators=(',', ':')), base64.b64encode(z).decode()))
js = io.open('scripts/v33bl.js', encoding='utf-8').read().replace('/*BLB*/', '\n' + ',\n'.join(blobs) + '\n').replace('/*BLR*/', '\n' + ',\n'.join(rigs) + '\n')
rep('function cached(key, fn) { return', js + '\nfunction cached(key, fn) { return')
# surface: real relief from the 3D noise (stone, bark, cloth) and a soft fill on the sides that face the camera, so nothing in the lane is a dark blob
rep("U.uDet = { value: 1 }; U.uObK = { value: 1 };", "U.uDet = { value: 1 }; U.uObK = { value: 1 }; U.uBump = { value: 0.03 }; U.uFill = { value: new THREE.Color(0x6a6670) };")
rep("sh.uniforms.uObK = U.uObK;\n", "sh.uniforms.uObK = U.uObK; sh.uniforms.uBump = U.uBump; sh.uniforms.uFill = U.uFill;\n")
rep("uniform float uObK;\\nuniform vec3 uRim;", "uniform float uObK;\\nuniform float uBump;\\nuniform vec3 uFill;\\nuniform vec3 uRim;")
rep("    .replace('#include <color_fragment>', '#include <color_fragment>\\n' + DETAIL_GLSL)\n", "    .replace('#include <color_fragment>', '#include <color_fragment>\\n' + DETAIL_GLSL)\n    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\\n' + BUMP_GLSL)\n")
rep("function detailPatch(sh) {", """const BUMP_GLSL = `
#ifndef NO_AO
if (uBump > 0.0) {
  float bh = texture(uN3, vOP * 1.31 + 0.37).r * 0.6 + texture(uN3, vOP * 3.7 + 0.71).r * 0.4;
  vec3 bx = dFdx(-vViewPosition), by = dFdy(-vViewPosition), b1 = cross(by, normal), b2 = cross(normal, bx); float bd = dot(bx, b1);
  normal = normalize(abs(bd) * normal - (uBump / (1.0 + 0.004 * dot(vViewPosition, vViewPosition))) * sign(bd) * (dFdx(bh) * b1 + dFdy(bh) * b2) * 2.2);
}
#endif`;
function detailPatch(sh) {""")
rep("outgoingLight += vec3(1.0, 0.62, 0.24) * obRim * 0.75 * float(OB_RIM) * uObK;", "outgoingLight += vec3(1.0, 0.62, 0.24) * obRim * 0.3 * float(OB_RIM) * uObK;\\noutgoingLight += diffuseColor.rgb * uFill * pow(1.0 - rimT, 0.7) * 1.25;")
io.open(F, 'w', encoding='utf-8').write(s)
print('mk_p101 ok', len(blobs), 'blobs', round(sum(map(len, blobs)) / 1024), 'KB')
