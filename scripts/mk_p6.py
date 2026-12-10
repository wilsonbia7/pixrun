import sys
p = 'work/index.html'
s = open(p, encoding='utf-8').read()
B = open('scripts/slime_builder.js', encoding='utf-8').read()
Q = open('scripts/slime_pose.js', encoding='utf-8').read()
def region(s, a, b, new):
    i = s.index(a); j = s.index(b, i)
    assert s.count(a) == 1, a
    return s[:i] + new + s[j:]
s = region(s, '/* ---------- astronaut rig: chunky hero proportions', '/* ---------- coin & power-up ---------- */', B)
s = region(s, 'function setGhost(on) {', '/* ---------- Glitch (the chaser)', Q)
old_slide = s[s.index('  else if (!PL.air && PL.roll > 0 && PL.slideK > 0.6) {'):]
old_slide = old_slide[:old_slide.index('\n') + 1]
reps = [
 ('const RIG_S = 0.8;', 'const RIG_S = 1;'),
 ('RIG = buildAstronaut(); MB_LOD = true; RIG.root.scale.setScalar(RIG_S);\n  scene.add(RIG.root);', 'RIG = buildSlime(); MB_LOD = true; RIG.root.scale.setScalar(RIG_S);\n  scene.add(RIG.root); initSplats();'),
 ('  if (PL.flip > 0 && PL.air) PL.flip = Math.min(PI * 2, PL.flip + dt * 7.5);\n', '  updateFlip(dt);\n'),
 ('PL.flip = 0.001; PL.springAir = true; PL.hopTz = null;', 'PL.springAir = true; PL.hopTz = null; startFlip();'),
 ("PL.flip = hasPU('sjump') ? 0.001 : 0;", "PL.flip = 0; if (hasPU('sjump')) startFlip();"),
 ('PL.vy = 0.5 * GRAV * T; PL.air = true; PL.roll = 0; PL.flip = 0;', 'PL.vy = 0.5 * GRAV * T; PL.air = true; PL.roll = 0; startFlip(T);'),
 ('  PL.flip = 0; if (fallSpeed > 5) PL.squash = Math.min(1, fallSpeed / 14);\n',
  '  const flipped = PL.flip > 0; PL.flip = 0; PL.flipT = 0; PL.sideT = -1; if (fallSpeed > 5) PL.squash = Math.min(1, fallSpeed / 14);\n'
  '  jellyKick(Math.min(3.2, fallSpeed * 0.16));\n'
  '  if (fallSpeed > 4 || flipped) {   // jelly splat: a puddle that spreads and soaks back in, and a ring of drops\n'
  '    splat(PL.x, PL.ground, dist, flipped ? 0.85 : 0.45 + Math.min(0.35, fallSpeed * 0.02));\n'
  '    for (let i = 0; i < (flipped ? 14 : 7); i++) { const a = rnd(0, PI * 2); addPart(PL.x + Math.cos(a) * 0.3, PL.ground + 0.06, dist + Math.sin(a) * 0.3, Math.cos(a) * rnd(1.2, 3), rnd(1.2, 3.2), Math.sin(a) * rnd(1.2, 3), rnd(0.3, 0.5), pick([JELLY.red, JELLY.blue, JELLY.green, 0x6dffa8]), rnd(0.04, 0.07), -16); }\n'
  "    if (fallSpeed > 9 || flipped) sfx('squish');\n  }\n"),
 ("PL.prevLane = PL.lane; PL.lane = nl; PL.fromX = PL.x; PL.toX = laneX(nl); PL.laneT = 0; sfx('lane');",
  "PL.prevLane = PL.lane; PL.lane = nl; PL.fromX = PL.x; PL.toX = laneX(nl); PL.laneT = 0; sfx('lane'); jellyKick(0.6);\n"
  "    if (PL.air && PL.sideT < 0 && !hasPU('jetpack') && airTimeLeft() > 0.38) { PL.sideT = 0; PL.sideDir = dir; sfx('whoosh'); }   // side roll"),
 ('if (PL.air) { PL.vy = Math.min(PL.vy, -FASTDROP_V); PL.rollQ = true; PL.hopTz = null; return; }', 'if (PL.air) { PL.vy = Math.min(PL.vy, -FASTDROP_V); PL.rollQ = true; PL.hopTz = null; if (PL.flip > 0) PL.flipQ = true; return; }'),
 ("  sfx('stumble'); buzz(45); addShake(5);", "  sfx('stumble'); buzz(45); addShake(5); jellyKick(2.5);"),
 ('  musicStop(); musicMuffle(false); staticLevel(0.07);', "  for (let i = 0; i < 18; i++) addPart(PL.x + rnd(-0.4, 0.4), PL.y + rnd(0.3, 1.2), dist - 0.3, rnd(-3.5, 3.5), rnd(1, 5), rnd(-1, 2.5), rnd(0.5, 0.9), pick([JELLY.red, JELLY.blue, JELLY.green]), rnd(0.05, 0.1), -16);\n  musicStop(); musicMuffle(false); staticLevel(0.07);"),
 ('Object.assign(PL, { ', 'Object.assign(PL, { flipT: 0, flipDur: 1, flipN: 1, flipQ: false, flipW: 0, sideT: -1, sideDir: 0, step: 0, trailI: 0, '),
 ('addPart(PL.x + pick([-0.13, 0.13]), PL.y + 0.7, dist + 0.3,', 'addPart(PL.x + pick([-0.1, 0.1]), PL.y + 0.45, dist + 0.3,'),
 (old_slide, "  else if (!PL.air && PL.roll > 0 && PL.slideK > 0.6) { for (let i = 0; i < 2; i++) addPart(PL.x + rnd(-0.45, 0.45), PL.ground + 0.03, dist + rnd(-0.6, 0.2), rnd(-1.2, 1.2), rnd(0.4, 1.4), rnd(2, 5), 0.42, pick([JELLY.green, 0x6dffa8, 0x3fd0e8, 0xeafcff]), rnd(0.04, 0.08), -6); if (Math.random() < 0.35) addPart(PL.x + rnd(-0.3, 0.3), PL.ground + 0.012, dist - 0.2, 0, 0, 0, 0.6, pick([JELLY.green, 0x4fe0b0]), 0.06, 0); }\n"),
 ("  boing() {", "  whoosh() { noise(0.2, { type: 'bandpass', freq: 420, freq2: 1900, q: 1.6, vol: 0.11 }); },\n  squish() { noise(0.13, { type: 'lowpass', freq: 1100, freq2: 260, q: 0.9, vol: 0.2 }); tone(170, 0.14, { type: 'sine', vol: 0.09, slide: 80 }); },\n  boing() {"),
 ("['KOŞAN ASTRONOT', 'GÖRDÜN MÜ?']", "['KOŞAN JÖLE', 'GÖRDÜN MÜ?']"),
 ("'ASTRONOT ARANIYOR'", "'JÖLE ARANIYOR'"),
 ('Slots: hero rig buildAstronaut (stand top 1.45 m', 'Slots: hero rig buildSlime (stand top 1.45 m'),
 ('player (logic + articulated astronaut)', 'player (logic + articulated jelly slime)'),
 ('a cartoon astronaut runs three lanes', 'a colourful jelly slime runs three lanes'),
]
for a, b in reps:
    assert s.count(a) == 1, ('count', s.count(a), a[:70])
    s = s.replace(a, b)
open(p, 'w', encoding='utf-8').write(s)
print('ok')
