import os
# v2 look, step 2: the hooded wanderer replaces the jelly slime (same rig interface, same hitbox)
P = 'work/index.html'
s = open(P, encoding='utf-8').read()
D = os.path.dirname(os.path.abspath(__file__))
B = open(os.path.join(D, 'wanderer_builder.js'), encoding='utf-8').read()
Q = open(os.path.join(D, 'wanderer_pose.js'), encoding='utf-8').read()

def region(s, a, b, new):
    assert s.count(a) == 1, a
    i = s.index(a); j = s.index(b, i)
    return s[:i] + new + s[j:]

def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, n, a[:90])
    s = s.replace(a, b)

s = region(s, '/* ---------- the hero: an RGB jelly slime', '/* ---------- coin & power-up ---------- */', B)
s = region(s, 'function setGhost(on) {', '/* ---------- Glitch (the chaser)', Q)
rep('RIG = buildSlime();', 'RIG = buildWanderer();')
rep('pick([JELLY.red, JELLY.blue, JELLY.green, 0x6dffa8])', 'pick([JELLY.blue, JELLY.green, JELLY.green])')
rep('pick([JELLY.green, 0x6dffa8, 0x3fd0e8, 0xeafcff])', 'pick([JELLY.blue, JELLY.green, 0xffd9a0])')
rep('pick([JELLY.green, 0x4fe0b0])', 'pick([JELLY.blue, JELLY.green])')
rep("squish() { noise(0.13, { type: 'lowpass', freq: 1100, freq2: 260, q: 0.9, vol: 0.2 }); tone(170, 0.14, { type: 'sine', vol: 0.09, slide: 80 }); }",
    "squish() { noise(0.12, { type: 'lowpass', freq: 600, freq2: 140, q: 0.7, vol: 0.22 }); tone(95, 0.1, { type: 'sine', vol: 0.1, slide: 55 }); }")
rep("['KOŞAN JÖLE', 'GÖRDÜN MÜ?']", "['GEZGİN', 'GÖRDÜN MÜ?']")
rep("'JÖLE ARANIYOR'", "'GEZGİN ARANIYOR'")
rep('Slots: hero rig buildSlime (stand top 1.45 m', 'Slots: hero rig buildWanderer (stand top 1.45 m')
rep('player (logic + articulated jelly slime)', 'player (logic + articulated hooded wanderer)')
assert 'uJelly' not in s and 'buildSlime' not in s and 'paintJelly' not in s
open(P, 'w', encoding='utf-8').write(s)
print('p9 ok', len(s.splitlines()))
