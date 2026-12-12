# V9-D · SES (v9d.js): world ambience (a bed and random events per world, crossfaded), footsteps by surface on the hero's stride,
# the missing crystalspikes, interface sounds (buy, deny, equip, tab, mission, ach), the music ducked under the big sounds and a
# soft compressor on the whole mix.
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
rep("function audioInit() {", "function audioInit__v9d() {")
# a filter whose frequency jumps from its default (350 Hz) at the very moment a noise burst starts can ring out a spike many
# times the burst's level (measured: 0.42 from a 0.04 highpass burst); start every filter at its frequency
rep("f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.freq || 2000, t0);", "f.type = o.type || 'bandpass'; f.frequency.value = o.freq || 2000; f.frequency.setValueAtTime(o.freq || 2000, t0);")
# and its gain is 1 until the burst starts: a source that starts between two samples lets one full-scale sample through
rep("const g = ac.createGain(); g.gain.setValueAtTime(o.vol || 0.2, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);", "const g = ac.createGain(); g.gain.value = 0; g.gain.setValueAtTime(o.vol || 0.2, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);")
rep("function sfx(name) { if (!AU.ac || !SAVE.sfx) return;", "function sfx__v9d(name) { if (!AU.ac || !SAVE.sfx) return;")
rep("function musicTick() {\n  const ac = AU.ac;\n  if (!ac || ac.state !== 'running') return;\n  if (!AU.playing && STATE === 'menu'", "function musicTick__v9d() {\n  const ac = AU.ac;\n  if (!ac || ac.state !== 'running') return;\n  if (!AU.playing && STATE === 'menu'")
rep("function milestones() { milestones__v9a(); pgTick(); }", "function milestones__v9d() { milestones__v9a(); pgTick(); }")
rep("/* v3 · obstacle fit:", open('scripts/v9d.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p44 ok')
