"""V51 · the same picture, lighter (scripts/v51hiz.js)"""
import io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page; from v43lib import lay
p = Page('v51'); H = os.path.dirname(os.path.abspath(__file__))
p.rep('sh.uniforms.uLp42 = PL42.p; sh.uniforms.uLc42 = PL42.c', 'sh.uniforms.uLp42 = PL42.v; sh.uniforms.uLc42 = PL42.cv', 3)
# the noise of the road from the table
a = p.t.index('float nw39(vec2 p){'); e = p.t.index('\n', a); p.t = p.t[:a] + '${NFN51(\'nw39\')}' + p.t[e:]
p.rep('\nconst WAY_FN = `', '\n' + io.open(os.path.join(H, 'v51gurultu.js'), encoding='utf-8').read() + 'const WAY_FN = `')
p.rep('uniform float uDst, uT38, uWs;\\nuniform vec3 uMA, uWy[3];\\n', 'uniform float uDst, uT38, uWs;\\nuniform vec3 uMA, uWy[3];\\nuniform highp sampler2D uNw51;\\n')
p.rep('Object.assign(sh.uniforms, { uDst: FLD.dist, uT38: FLD.t, uMA: { value: SKYH }, uWy: U,', 'Object.assign(sh.uniforms, { uNw51: { value: NOISE51 }, uDst: FLD.dist, uT38: FLD.t, uMA: { value: SKYH }, uWy: U,')
# the ladder: four dots for one only on the two highest steps, every step below truly lighter
a = p.t.index('const QLAD = ['); e = p.t.index('];', a); L = [(4, 2048, 1, 0), (4, 1024, 1, 0), (0, 1024, 1, 0), (0, 1024, 1, 1), (0, 1024, 1, 1), (0, 512, 0, 1)]
p.t = p.t[:a] + 'const QLAD = [\n' + ',\n'.join('  { gf: 1, res: 2, msaa: %d, sh: %d, bloom: %d, dof: 0, sparse: %d }' % q for q in L) + '\n' + p.t[e:]
p.rep("m.customProgramCacheKey = () => 'clf46' + th;", "m.customProgramCacheKey = () => 'clf46';")
p.swap('gfRes', '''const RES51 = { q: [1, 0.9, 0.8, 0.72, 0.64, 0.54], sky: 0.8 };
const gfRes = (i) => { const a = Math.max(320, AW), q = RES51.q[i] ?? 1; return a < 600 ? Math.min(SCALE, 2) : Math.min(1, 1200 / a) * q; }, gfFor = (i) => gfRes(i) * AW / W;   // never more than 1200 dots across; a slower phone draws fewer and the last pass makes them large softly''')
p.rep('if (SAVE.fpsCap === 60 && rawAvg < 10.5)', 'if ((SAVE.fpsCap === 60 || PACE51.on) && rawAvg < 10.5)')
# the page itself holds as many dots as are drawn: the screen makes them large for nothing
p.rep('const q = APX(), k = QUAL.idx < 4 ? q : 1, d = q * W * SCALE / cvs.width / DPR; renderer.setSize(AW * k, AH * k, false);', 'const d = W * SCALE / cvs.width / DPR; renderer.setSize(Math.min(AW, GW), GW < AW ? GH : AH, false);')
p.rep('glc.width !== AW * (idx < 4 ? APX() : 1)', 'glc.width !== Math.min(AW, Math.round(AW * gfRes(idx)))')
lay(p, io.open(os.path.join(H, 'v51hiz.js'), encoding='utf-8').read())
p.done()
